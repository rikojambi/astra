import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, Bot, CheckCircle2, KeyRound, Loader2, MessageCircle, RotateCcw,
  Send, Settings2, ShieldCheck, Sparkles, Trash2,
} from 'lucide-react';
import {
  Badge, Button, Card, CardHeader, Disclaimer, Field, Input, PageHeader, Select, Textarea,
} from '@/components/ui/primitives';
import { cn } from '@/lib/utils/cn';
import { db } from '@/lib/db/schema';
import { decryptSecret, encryptSecret, maskSecret } from '@/lib/ai/crypto';
import { AI_DISCLAIMER, askAstra, type AiAnswer } from '@/lib/ai/client';
import type { AiSettings } from '@/types';

type Provider = AiSettings['provider'];

interface SettingsForm {
  provider: Provider;
  baseUrl: string;
  model: string;
  temperature: string;
  maxTokens: string;
  enabled: boolean;
  apiKey: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  references: string[];
  mode?: AiAnswer['mode'];
  createdAt: string;
}

const PROVIDERS: Array<{ value: Provider; label: string; hint: string }> = [
  { value: 'none', label: 'Tidak ada — lokal saja', hint: 'Tanpa penyedia: jawaban memakai pencarian lokal (local fallback).' },
  { value: 'gemini', label: 'Google Gemini', hint: 'Contoh base URL: https://generativelanguage.googleapis.com/v1beta' },
  { value: 'openai-compatible', label: 'OpenAI-compatible', hint: 'Contoh base URL: https://api.openai.com/v1' },
  { value: 'ollama', label: 'Ollama (lokal)', hint: 'Contoh base URL: http://localhost:11434 — biasanya tanpa kunci API.' },
];

const DEFAULT_FORM: SettingsForm = {
  provider: 'none', baseUrl: '', model: '', temperature: '0.4', maxTokens: '1024',
  enabled: false, apiKey: '',
};

const EXAMPLE_PROMPTS = [
  'Apa perbedaan weton dan zodiak barat?',
  'Bagaimana cara menghitung neptu weton?',
  'Jelaskan shio tikus dan elemen penanggalannya.',
  'Apakah astrologi termasuk ilmu pengetahuan?',
];

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui.';
}

export default function Ai() {
  const [form, setForm] = useState<SettingsForm>(DEFAULT_FORM);
  const [hasStoredKey, setHasStoredKey] = useState(false);
  const [keyPreview, setKeyPreview] = useState('—');
  const [settingsError, setSettingsError] = useState('');
  const [settingsNotice, setSettingsNotice] = useState('');
  const [saving, setSaving] = useState(false);

  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatError, setChatError] = useState('');
  const [asking, setAsking] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    async function load(): Promise<void> {
      try {
        const settings = await db.ai_settings.get('default');
        if (!active || !settings) return;
        setForm({
          provider: settings.provider,
          baseUrl: settings.baseUrl ?? '',
          model: settings.model ?? '',
          temperature: String(settings.temperature ?? 0.4),
          maxTokens: String(settings.maxTokens ?? 1024),
          enabled: Boolean(settings.enabled),
          apiKey: '',
        });
        const decrypted = await decryptSecret(settings.apiKeyEncrypted);
        if (!active) return;
        setHasStoredKey(Boolean(decrypted));
        setKeyPreview(decrypted ? maskSecret(decrypted) : '—');
      } catch (cause) {
        if (active) setSettingsError(`Gagal memuat pengaturan: ${messageOf(cause)}`);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, asking]);

  function update<K extends keyof SettingsForm>(key: K, value: SettingsForm[K]): void {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSettingsError('');
    setSettingsNotice('');
    const temperature = Number(form.temperature);
    const maxTokens = Number(form.maxTokens);
    if (!Number.isFinite(temperature) || temperature < 0 || temperature > 2) {
      setSettingsError('Temperature harus berupa angka antara 0 dan 2.');
      return;
    }
    if (!Number.isInteger(maxTokens) || maxTokens < 1 || maxTokens > 32768) {
      setSettingsError('Max tokens harus berupa bilangan bulat antara 1 dan 32768.');
      return;
    }
    setSaving(true);
    try {
      const existing = await db.ai_settings.get('default');
      const plainKey = form.apiKey.trim();
      const apiKeyEncrypted = plainKey
        ? await encryptSecret(plainKey)
        : existing?.apiKeyEncrypted ?? '';
      const record: AiSettings = {
        id: 'default',
        provider: form.provider,
        baseUrl: form.baseUrl.trim(),
        model: form.model.trim(),
        temperature,
        maxTokens,
        enabled: form.enabled,
        apiKeyEncrypted,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await db.ai_settings.put(record);
      const storedPlain = apiKeyEncrypted ? await decryptSecret(apiKeyEncrypted) : '';
      setHasStoredKey(Boolean(storedPlain));
      setKeyPreview(storedPlain ? maskSecret(storedPlain) : '—');
      setForm((current) => ({ ...current, apiKey: '' }));
      setSettingsNotice('Pengaturan disimpan di perangkat ini. Kunci API tidak ditampilkan lagi setelah disimpan.');
    } catch (cause) {
      setSettingsError(`Gagal menyimpan pengaturan: ${messageOf(cause)}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleClearKey(): Promise<void> {
    setSettingsError('');
    setSettingsNotice('');
    try {
      const existing = await db.ai_settings.get('default');
      const record: AiSettings = existing
        ? { ...existing, apiKeyEncrypted: '', updatedAt: new Date().toISOString() }
        : {
          id: 'default', provider: 'none', baseUrl: '', model: '', temperature: 0.4,
          maxTokens: 1024, enabled: false, apiKeyEncrypted: '', updatedAt: new Date().toISOString(),
        };
      await db.ai_settings.put(record);
      setForm((current) => ({ ...current, apiKey: '' }));
      setHasStoredKey(false);
      setKeyPreview('—');
      setSettingsNotice('Kunci API tersimpan telah dihapus dari perangkat.');
    } catch (cause) {
      setSettingsError(`Gagal menghapus kunci: ${messageOf(cause)}`);
    }
  }

  async function sendPrompt(value: string): Promise<void> {
    const prompt = value.trim();
    if (!prompt || asking) return;
    setChatError('');
    setQuery('');
    setMessages((current) => [...current, {
      id: `user-${Date.now()}`, role: 'user', text: prompt, references: [], createdAt: new Date().toISOString(),
    }]);
    setAsking(true);
    try {
      const answer = await askAstra(prompt);
      setMessages((current) => [...current, {
        id: `assistant-${Date.now()}`, role: 'assistant', text: answer.text,
        references: answer.references, mode: answer.mode, createdAt: new Date().toISOString(),
      }]);
    } catch (cause) {
      setChatError(`Permintaan gagal: ${messageOf(cause)}`);
    } finally {
      setAsking(false);
    }
  }

  function clearHistory(): void {
    setMessages([]);
    setChatError('');
    setQuery('');
  }

  const providerHint = PROVIDERS.find((item) => item.value === form.provider)?.hint ?? '';

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader
        eyebrow="Asisten ensiklopedia"
        title="Astra AI"
        description="Tanyakan weton, zodiak, shio, atau isi ensiklopedia. Pengaturan penyedia dan kunci API disimpan terenkripsi di perangkat ini, bukan di server."
        action={<Badge tone="gold"><Sparkles className="mr-1 h-3 w-3" />Opsional & lokal</Badge>}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="space-y-5">
          <Card>
            <CardHeader title="Pengaturan penyedia" subtitle="Pilih penyedia atau biarkan kosong untuk memakai pencarian lokal." icon={<Settings2 className="h-5 w-5" />} />
            <form onSubmit={(event) => void handleSave(event)} className="space-y-4">
              <Field label="Penyedia" hint={providerHint}>
                <Select value={form.provider} onChange={(event) => update('provider', event.target.value as Provider)}>
                  {PROVIDERS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </Select>
              </Field>
              <Field label="Base URL" hint="Dibiarkan kosong memakai nilai bawaan penyedia.">
                <Input value={form.baseUrl} onChange={(event) => update('baseUrl', event.target.value)} placeholder="https://…" />
              </Field>
              <Field label="Model" hint="Misalnya gemini-2.0-flash, gpt-4o-mini, atau llama3.2.">
                <Input value={form.model} onChange={(event) => update('model', event.target.value)} placeholder="nama-model" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Temperature" hint="Rentang 0–2.">
                  <Input type="number" min={0} max={2} step={0.1} value={form.temperature} onChange={(event) => update('temperature', event.target.value)} />
                </Field>
                <Field label="Max tokens" hint="Panjang jawaban maksimum.">
                  <Input type="number" min={1} max={32768} step={1} value={form.maxTokens} onChange={(event) => update('maxTokens', event.target.value)} />
                </Field>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={form.enabled} onChange={(event) => update('enabled', event.target.checked)} className="h-4 w-4 accent-amber-400" />
                Aktifkan penyedia AI
              </label>
              {!form.enabled && <p className="text-xs text-amber-200/80">Saat nonaktif, Astra AI otomatis memakai jawaban local fallback dari data lokal.</p>}

              <div className="rounded-xl border border-white/10 bg-navy-950/40 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <KeyRound className="h-4 w-4 text-gold-300" />
                  <span className="text-xs text-slate-400">Kunci tersimpan (masked):</span>
                  <code className="break-all text-xs text-slate-200">{hasStoredKey ? keyPreview : 'Belum ada kunci tersimpan'}</code>
                </div>
              </div>
              <Field
                label="Kunci API"
                hint="Dienkripsi AES-GCM dengan CryptoKey non-extractable. Isi hanya jika ingin menyimpan kunci baru; kolom dikosongkan setelah simpan."
              >
                <Input type="password" autoComplete="off" value={form.apiKey} onChange={(event) => update('apiKey', event.target.value)} placeholder={hasStoredKey ? 'Kosongkan untuk mempertahankan kunci lama' : 'Masukkan kunci API'} />
              </Field>

              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={saving}><ShieldCheck className="h-4 w-4" />{saving ? 'Menyimpan…' : 'Simpan pengaturan'}</Button>
                <Button type="button" variant="ghost" onClick={() => void handleClearKey()} disabled={!hasStoredKey}><Trash2 className="h-4 w-4" />Hapus kunci</Button>
              </div>
            </form>
            {settingsError && <p className="mt-4 flex items-start gap-2 text-sm text-rose-300"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{settingsError}</p>}
            {settingsNotice && <p className="mt-4 flex items-start gap-2 text-sm text-emerald-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{settingsNotice}</p>}
            <p className="mt-4 text-xs leading-relaxed text-slate-500">Kunci API tidak pernah dicetak, tidak dikirim ke server aplikasi, dan tidak disertakan dalam berkas cadangan. Jika kunci hilang karena kunci enkripsi perangkat dihapus, simpan ulang kunci API Anda.</p>
          </Card>

          <Card>
            <CardHeader title="Contoh pertanyaan" subtitle="Klik untuk mengisi percakapan." icon={<MessageCircle className="h-5 w-5" />} />
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.map((prompt) => (
                <Button key={prompt} type="button" variant="ghost" className="h-auto min-h-10 whitespace-normal text-left text-xs" onClick={() => void sendPrompt(prompt)} disabled={asking}>
                  {prompt}
                </Button>
              ))}
            </div>
          </Card>
        </div>

        <Card className="flex min-h-[32rem] flex-col">
          <CardHeader
            title="Percakapan"
            subtitle="Jawaban memakai konteks ensiklopedia lokal bila tersedia."
            icon={<Bot className="h-5 w-5" />}
          />
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <Badge tone={form.enabled && form.provider !== 'none' ? 'good' : 'caution'}>
              {form.enabled && form.provider !== 'none' ? 'Penyedia aktif' : 'Local fallback'}
            </Badge>
            <Button type="button" variant="ghost" onClick={clearHistory} disabled={messages.length === 0}>
              <RotateCcw className="h-4 w-4" />Kosongkan riwayat
            </Button>
          </div>

          <div className="min-h-[20rem] flex-1 space-y-3 overflow-y-auto rounded-xl border border-white/10 bg-navy-950/40 p-3 md:max-h-[52vh] md:p-4">
            {messages.length === 0 ? (
              <div className="flex h-full min-h-[16rem] flex-col items-center justify-center px-4 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-gold/25 bg-gold/10 text-gold-300"><Bot className="h-6 w-6" /></span>
                <p className="mt-3 font-medium text-slate-200">Belum ada percakapan</p>
                <p className="mt-1 max-w-sm text-sm text-slate-500">Tuliskan pertanyaan tentang weton, zodiak, shio, atau pilih contoh pertanyaan.</p>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <div className={cn(
                    'max-w-[95%] rounded-2xl border p-3.5 text-sm leading-relaxed md:max-w-[85%]',
                    message.role === 'user'
                      ? 'border-gold/30 bg-gold/10 text-gold-100'
                      : 'border-white/10 bg-navy-950/70 text-slate-200',
                  )}>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {message.role === 'assistant'
                        ? <Bot className="h-4 w-4 text-gold-300" />
                        : <MessageCircle className="h-4 w-4 text-gold-300" />}
                      <span className="text-[11px] uppercase tracking-wider text-slate-500">{message.role === 'user' ? 'Anda' : 'Astra AI'}</span>
                      {message.mode && (
                        <Badge tone={message.mode === 'provider' ? 'good' : 'caution'}>
                          {message.mode === 'provider' ? 'Jawaban provider' : 'Local fallback'}
                        </Badge>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap">{message.text}</p>
                    {message.references.length > 0 && (
                      <div className="mt-3 border-t border-white/10 pt-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Rujukan lokal</p>
                        <ul className="mt-1.5 flex flex-wrap gap-2">
                          {message.references.map((reference, index) => (
                            <li key={`${reference}-${index}`}>
                              {reference.startsWith('/') ? (
                                <Link to={reference} className="text-xs text-gold-300 hover:underline">{reference}</Link>
                              ) : (
                                <a href={reference} target="_blank" rel="noreferrer" className="text-xs text-gold-300 hover:underline">{reference}</a>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p className="mt-2 text-[10px] text-slate-500">{message.createdAt}</p>
                  </div>
                </div>
              ))
            )}
            {asking && (
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" />Astra sedang menyusun jawaban…
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {chatError && <p className="mt-3 flex items-start gap-2 text-sm text-rose-300"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{chatError}</p>}

          <form
            className="mt-4 flex flex-col gap-2 sm:flex-row"
            onSubmit={(event) => { event.preventDefault(); void sendPrompt(query); }}
          >
            <Textarea
              className="min-h-11 flex-1 resize-none"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tanyakan sesuatu tentang ensiklopedia…"
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void sendPrompt(query);
                }
              }}
            />
            <Button type="submit" disabled={asking || !query.trim()} className="shrink-0"><Send className="h-4 w-4" />Kirim</Button>
          </form>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader title="Catatan penggunaan" subtitle="Baca sebelum memakai jawaban Astra AI." icon={<ShieldCheck className="h-5 w-5" />} />
        <p className="text-sm leading-relaxed text-slate-300">{AI_DISCLAIMER}</p>
        <Disclaimer className="mt-4" />
      </Card>
    </div>
  );
}
