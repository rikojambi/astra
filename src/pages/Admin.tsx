import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Activity, AlertTriangle, BookOpen, CheckCircle2, ClipboardList, Database, Download,
  FileJson, FileText, History, Image as ImageIcon, Pencil, Plus, RefreshCw, Save,
  ShieldAlert, ShieldCheck, Trash2, Upload, UserCog, type LucideIcon,
} from 'lucide-react';
import {
  Badge, Button, Card, CardHeader, Disclaimer, Field, Input, PageHeader, Select, StatCard, Textarea,
} from '@/components/ui/primitives';
import { cn } from '@/lib/utils/cn';
import { COLLECTION_NAMES, db, type CollectionName, type Illustration } from '@/lib/db/schema';
import { getDatabaseStats } from '@/lib/db/seed';
import {
  exportBackup, importBackup, importRecords, logAudit, validateDatabase, type BackupPayload,
} from '@/lib/db/management';
import type {
  AuditLog, DataImport, KnowledgeArticle, KnowledgeCategory, Locale, Role, Source,
  ValidationLog, Verification, WetonInterpretation,
} from '@/types';

type TabId =
  | 'ringkasan' | 'artikel' | 'interpretasi' | 'sumber' | 'impor'
  | 'validasi' | 'cadangan' | 'audit' | 'ilustrasi';

const TABS: Array<{ id: TabId; label: string; icon: LucideIcon }> = [
  { id: 'ringkasan', label: 'Ringkasan', icon: Activity },
  { id: 'artikel', label: 'Artikel', icon: BookOpen },
  { id: 'interpretasi', label: 'Interpretasi', icon: FileText },
  { id: 'sumber', label: 'Sumber', icon: Database },
  { id: 'impor', label: 'Impor', icon: Upload },
  { id: 'validasi', label: 'Validasi', icon: ClipboardList },
  { id: 'cadangan', label: 'Cadangan', icon: Download },
  { id: 'audit', label: 'Audit', icon: History },
  { id: 'ilustrasi', label: 'Ilustrasi', icon: ImageIcon },
];

const ROLES: Role[] = ['Super Admin', 'Editor', 'Researcher', 'User'];
const VERIFICATIONS: Verification[] = ['verified', 'needs-review', 'unverified', 'conflict'];
const FORMATS: DataImport['format'][] = ['json', 'csv', 'markdown', 'manual', 'bulk'];

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui.';
}

function parseList(value: string): string[] {
  return value.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
}

function verificationTone(value?: Verification): 'good' | 'caution' | 'neutral' {
  if (value === 'verified') return 'good';
  if (value === 'conflict') return 'caution';
  return 'neutral';
}

function severityTone(value: ValidationLog['severity']): 'good' | 'caution' | 'neutral' {
  if (value === 'error') return 'caution';
  if (value === 'warning') return 'neutral';
  return 'good';
}

function readStoredRole(): Role {
  try {
    const stored = localStorage.getItem('astra-admin-role');
    return ROLES.find((role) => role === stored) ?? 'Super Admin';
  } catch {
    return 'Super Admin';
  }
}

interface ArticleFormState {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  categoryId: string;
  illustration: string;
  references: string;
  author: string;
  updatedAt: string;
  tags: string;
  related: string;
  language: Locale;
  verification: Verification;
}

function emptyArticleForm(): ArticleFormState {
  return {
    id: '', slug: '', title: '', summary: '', content: '', categoryId: '', illustration: '',
    references: '', author: 'Admin Lokal', updatedAt: new Date().toISOString().slice(0, 10),
    tags: '', related: '', language: 'id', verification: 'unverified',
  };
}

function articleToForm(article: KnowledgeArticle): ArticleFormState {
  return {
    id: article.id, slug: article.slug, title: article.title, summary: article.summary,
    content: article.content, categoryId: article.categoryId, illustration: article.illustration ?? '',
    references: (article.references ?? []).join('\n'), author: article.author,
    updatedAt: article.updatedAt || new Date().toISOString().slice(0, 10),
    tags: (article.tags ?? []).join('\n'), related: (article.related ?? []).join('\n'),
    language: article.language, verification: article.verification ?? 'unverified',
  };
}

function ArticleManager({ articles, categories, onChanged }: {
  articles: KnowledgeArticle[];
  categories: KnowledgeCategory[];
  onChanged: () => void;
}) {
  const [form, setForm] = useState<ArticleFormState>(emptyArticleForm);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const update = <K extends keyof ArticleFormState>(key: K, value: ArticleFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!form.id.trim() || !form.slug.trim() || !form.title.trim()) {
      setError('ID, slug, dan judul wajib diisi.');
      return;
    }
    const record: KnowledgeArticle = {
      ...form,
      id: form.id.trim(),
      slug: form.slug.trim(),
      title: form.title.trim(),
      references: parseList(form.references),
      tags: parseList(form.tags),
      related: parseList(form.related),
      updatedAt: form.updatedAt || new Date().toISOString().slice(0, 10),
    };
    setBusy(true);
    try {
      await db.knowledge_articles.put(record);
      await logAudit(
        'local-admin', 'Admin Lokal', editing ? 'update-article' : 'create-article',
        'knowledge_article', `${record.title} (${record.id})`, record.id,
      );
      setForm(emptyArticleForm());
      setEditing(false);
      setNotice(editing ? 'Artikel berhasil diperbarui.' : 'Artikel berhasil dibuat.');
      onChanged();
    } catch (cause) {
      setError(`Gagal menyimpan artikel: ${messageOf(cause)}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(article: KnowledgeArticle): Promise<void> {
    if (!window.confirm(`Hapus artikel "${article.title}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    setError('');
    setNotice('');
    try {
      await db.knowledge_articles.delete(article.id);
      await logAudit('local-admin', 'Admin Lokal', 'delete-article', 'knowledge_article', `Artikel ${article.id} dihapus.`, article.id);
      setNotice('Artikel berhasil dihapus.');
      onChanged();
    } catch (cause) {
      setError(`Gagal menghapus artikel: ${messageOf(cause)}`);
    }
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          title={editing ? 'Ubah artikel' : 'Artikel baru'}
          subtitle="Catatan ditulis ke IndexedDB perangkat ini. Referensi, tag, dan terkait dipisah dengan koma atau baris baru."
          icon={editing ? <Pencil className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
        />
        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Field label="ID"><Input value={form.id} onChange={(event) => update('id', event.target.value)} placeholder=" article-contoh" required /></Field>
            <Field label="Slug"><Input value={form.slug} onChange={(event) => update('slug', event.target.value)} placeholder="artikel-contoh" required /></Field>
            <Field label="Kategori">
              <Select value={form.categoryId} onChange={(event) => update('categoryId', event.target.value)}>
                <option value="">— Pilih kategori —</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </Select>
            </Field>
            <div className="md:col-span-2"><Field label="Judul"><Input value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="Judul artikel" required /></Field></div>
            <Field label="Penulis"><Input value={form.author} onChange={(event) => update('author', event.target.value)} /></Field>
            <Field label="Diperbarui"><Input type="date" value={form.updatedAt} onChange={(event) => update('updatedAt', event.target.value)} /></Field>
            <Field label="Bahasa">
              <Select value={form.language} onChange={(event) => update('language', event.target.value as Locale)}>
                <option value="id">Bahasa Indonesia</option>
                <option value="en">English</option>
              </Select>
            </Field>
            <Field label="Status verifikasi">
              <Select value={form.verification} onChange={(event) => update('verification', event.target.value as Verification)}>
                {VERIFICATIONS.map((value) => <option key={value} value={value}>{value}</option>)}
              </Select>
            </Field>
            <Field label="Ilustrasi (path)" hint="Opsional; teks kosong berarti tanpa ilustrasi.">
              <Input value={form.illustration} onChange={(event) => update('illustration', event.target.value)} placeholder="/illustrations/contoh.svg" />
            </Field>
            <div className="md:col-span-2"><Field label="Referensi"><Textarea value={form.references} onChange={(event) => update('references', event.target.value)} placeholder={'src-karjanto-2020\nsrc-lunar-js'} /></Field></div>
            <Field label="Tag"><Textarea value={form.tags} onChange={(event) => update('tags', event.target.value)} placeholder="weton, kalender" /></Field>
            <Field label="Artikel terkait"><Textarea value={form.related} onChange={(event) => update('related', event.target.value)} placeholder="article-contoh-lain" /></Field>
            <div className="md:col-span-2 xl:col-span-3"><Field label="Ringkasan"><Textarea value={form.summary} onChange={(event) => update('summary', event.target.value)} placeholder="Ringkasan singkat artikel" /></Field></div>
            <div className="md:col-span-2 xl:col-span-3"><Field label="Konten"><Textarea className="min-h-40" value={form.content} onChange={(event) => update('content', event.target.value)} placeholder="Isi artikel lengkap" /></Field></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}><Save className="h-4 w-4" />{busy ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Buat artikel'}</Button>
            {editing && <Button type="button" variant="ghost" onClick={() => { setForm(emptyArticleForm()); setEditing(false); setError(''); }}>Batal</Button>}
          </div>
          {error && <p className="flex items-start gap-2 text-sm text-rose-300"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
          {notice && <p className="flex items-start gap-2 text-sm text-emerald-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{notice}</p>}
        </form>
      </Card>

      <Card>
        <CardHeader title={`Daftar artikel (${articles.length})`} subtitle="Ubah atau hapus entri artikel pengetahuan lokal." icon={<BookOpen className="h-5 w-5" />} />
        {articles.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada artikel.</p>
        ) : (
          <ul className="space-y-3">
            {articles.map((article) => (
              <li key={article.id} className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-100">{article.title}</p>
                    <p className="mt-1 break-words text-xs text-slate-500">{article.id} · /{article.slug} · {article.categoryId || 'tanpa kategori'}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-400">{article.summary || 'Tanpa ringkasan.'}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge tone={verificationTone(article.verification)}>{article.verification ?? 'unverified'}</Badge>
                      <Badge>{article.language === 'id' ? 'Bahasa Indonesia' : 'English'}</Badge>
                      <Badge tone="neutral">{article.updatedAt || 'tanpa tanggal'}</Badge>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button type="button" variant="ghost" onClick={() => { setForm(articleToForm(article)); setEditing(true); setError(''); setNotice(''); }}><Pencil className="h-4 w-4" />Ubah</Button>
                    <Button type="button" variant="ghost" onClick={() => void handleDelete(article)}><Trash2 className="h-4 w-4" />Hapus</Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

interface InterpretationFormState {
  id: string;
  wetonId: string;
  school: string;
  domain: string;
  text: string;
  sourceIds: string;
  verification: Verification;
}

function emptyInterpretationForm(): InterpretationFormState {
  return { id: '', wetonId: '', school: '', domain: '', text: '', sourceIds: '', verification: 'unverified' };
}

function interpretationToForm(item: WetonInterpretation): InterpretationFormState {
  return {
    id: item.id, wetonId: item.wetonId, school: item.school, domain: item.domain,
    text: item.text, sourceIds: (item.sourceIds ?? []).join('\n'),
    verification: item.verification ?? 'unverified',
  };
}

function InterpretationManager({ items, onChanged }: {
  items: WetonInterpretation[];
  onChanged: () => void;
}) {
  const [form, setForm] = useState<InterpretationFormState>(emptyInterpretationForm);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const update = <K extends keyof InterpretationFormState>(key: K, value: InterpretationFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!form.id.trim() || !form.wetonId.trim() || !form.text.trim()) {
      setError('ID, ID weton, dan teks wajib diisi.');
      return;
    }
    const record: WetonInterpretation = {
      ...form,
      id: form.id.trim(),
      wetonId: form.wetonId.trim(),
      school: form.school.trim(),
      domain: form.domain.trim(),
      sourceIds: parseList(form.sourceIds),
      updatedAt: new Date().toISOString(),
    };
    setBusy(true);
    try {
      await db.weton_interpretations.put(record);
      await logAudit(
        'local-admin', 'Admin Lokal', editing ? 'update-interpretation' : 'create-interpretation',
        'weton_interpretation', `${record.wetonId} · ${record.domain} (${record.id})`, record.id,
      );
      setForm(emptyInterpretationForm());
      setEditing(false);
      setNotice(editing ? 'Interpretasi berhasil diperbarui.' : 'Interpretasi berhasil dibuat.');
      onChanged();
    } catch (cause) {
      setError(`Gagal menyimpan interpretasi: ${messageOf(cause)}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(item: WetonInterpretation): Promise<void> {
    if (!window.confirm(`Hapus interpretasi ${item.id}? Tindakan ini tidak dapat dibatalkan.`)) return;
    setError('');
    setNotice('');
    try {
      await db.weton_interpretations.delete(item.id);
      await logAudit('local-admin', 'Admin Lokal', 'delete-interpretation', 'weton_interpretation', `Interpretasi ${item.id} dihapus.`, item.id);
      setNotice('Interpretasi berhasil dihapus.');
      onChanged();
    } catch (cause) {
      setError(`Gagal menghapus interpretasi: ${messageOf(cause)}`);
    }
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          title={editing ? 'Ubah interpretasi' : 'Interpretasi baru'}
          subtitle="Interpretasi adalah tradisi dan hiburan, bukan pernyataan ilmiah. Sumber ditulis satu ID per baris."
          icon={editing ? <Pencil className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
        />
        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Field label="ID"><Input value={form.id} onChange={(event) => update('id', event.target.value)} placeholder="weton-selasa-kliwon-career" required /></Field>
            <Field label="ID weton"><Input value={form.wetonId} onChange={(event) => update('wetonId', event.target.value)} placeholder="weton-selasa-kliwon" required /></Field>
            <Field label="Aliran / mazhab"><Input value={form.school} onChange={(event) => update('school', event.target.value)} placeholder="primbon" /></Field>
            <Field label="Domain"><Input value={form.domain} onChange={(event) => update('domain', event.target.value)} placeholder="career" /></Field>
            <Field label="Status verifikasi">
              <Select value={form.verification} onChange={(event) => update('verification', event.target.value as Verification)}>
                {VERIFICATIONS.map((value) => <option key={value} value={value}>{value}</option>)}
              </Select>
            </Field>
            <Field label="ID sumber"><Textarea value={form.sourceIds} onChange={(event) => update('sourceIds', event.target.value)} placeholder={'src-karjanto-2020\nsrc-detik-2024'} /></Field>
            <div className="md:col-span-2 xl:col-span-3"><Field label="Teks interpretasi"><Textarea className="min-h-32" value={form.text} onChange={(event) => update('text', event.target.value)} placeholder="Tuliskan interpretasi sebagai tradisi…" required /></Field></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}><Save className="h-4 w-4" />{busy ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Buat interpretasi'}</Button>
            {editing && <Button type="button" variant="ghost" onClick={() => { setForm(emptyInterpretationForm()); setEditing(false); setError(''); }}>Batal</Button>}
          </div>
          {error && <p className="flex items-start gap-2 text-sm text-rose-300"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
          {notice && <p className="flex items-start gap-2 text-sm text-emerald-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{notice}</p>}
        </form>
      </Card>

      <Card>
        <CardHeader title={`Daftar interpretasi (${items.length})`} subtitle="Entri yang dipakai halaman weton dan kecocokan." icon={<FileText className="h-5 w-5" />} />
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada interpretasi.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-100">{item.wetonId} · {item.domain || 'umum'}</p>
                    <p className="mt-1 break-words text-xs text-slate-500">{item.id} · {item.school || 'tanpa aliran'}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-400">{item.text}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge tone={verificationTone(item.verification)}>{item.verification ?? 'unverified'}</Badge>
                      <Badge tone="neutral">{(item.sourceIds ?? []).length} sumber</Badge>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button type="button" variant="ghost" onClick={() => { setForm(interpretationToForm(item)); setEditing(true); setError(''); setNotice(''); }}><Pencil className="h-4 w-4" />Ubah</Button>
                    <Button type="button" variant="ghost" onClick={() => void handleDelete(item)}><Trash2 className="h-4 w-4" />Hapus</Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function SourceRegistry({ sources }: { sources: Source[] }) {
  return (
    <Card>
      <CardHeader title={`Registrasi sumber (${sources.length})`} subtitle="Daftar hanya-baca. Metadata ini bukan bukti bahwa konten dapat diambil otomatis; CORS, robots.txt, dan lisensi tetap berlaku." icon={<Database className="h-5 w-5" />} />
      {sources.length === 0 ? (
        <p className="text-sm text-slate-500">Belum ada sumber terdaftar.</p>
      ) : (
        <ul className="space-y-3">
          {sources.map((source) => (
            <li key={source.id} className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium text-slate-100">{source.name}</p>
                  <a href={source.url} target="_blank" rel="noreferrer" className="mt-1 block break-all text-xs text-gold-300 hover:underline">{source.url}</a>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Badge tone={source.status === 'active' ? 'good' : source.status === 'blocked' ? 'caution' : 'neutral'}>{source.status}</Badge>
                  <Badge tone="gold">{source.credibility}</Badge>
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500">Lisensi: {source.license} · Jenis: {source.type} · Bahasa: {source.language}</p>
              <p className="mt-2 text-sm text-slate-400">{source.verificationNote}</p>
              <p className="mt-2 flex items-center gap-2 text-xs">
                {source.robotsRespected
                  ? <><ShieldCheck className="h-4 w-4 text-emerald-300" /><span className="text-emerald-300">robotsRespected: true</span></>
                  : <><ShieldAlert className="h-4 w-4 text-amber-300" /><span className="text-amber-300">robotsRespected: false — perlu ditinjau</span></>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function ImportPanel({ onChanged }: { onChanged: () => void }) {
  const [format, setFormat] = useState<DataImport['format']>('json');
  const [entityType, setEntityType] = useState<CollectionName>('knowledge_articles');
  const [text, setText] = useState('');
  const [filename, setFilename] = useState('');
  const [result, setResult] = useState<DataImport | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');
    setResult(null);
    setBusy(true);
    try {
      const record = await importRecords({
        format, entityType, text, filename: filename.trim() || undefined, actorId: 'local-admin',
      });
      setResult(record);
      onChanged();
    } catch (cause) {
      setError(`Impor gagal: ${messageOf(cause)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Impor data" subtitle="Menerima JSON, CSV, markdown, entri manual, atau data bulk yang sudah dinormalisasi. Setiap rekaman wajib memiliki id." icon={<Upload className="h-5 w-5" />} />
      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Format">
            <Select value={format} onChange={(event) => setFormat(event.target.value as DataImport['format'])}>
              {FORMATS.map((value) => <option key={value} value={value}>{value}</option>)}
            </Select>
          </Field>
          <Field label="Koleksi tujuan">
            <Select value={entityType} onChange={(event) => setEntityType(event.target.value as CollectionName)}>
              {COLLECTION_NAMES.map((name) => <option key={name} value={name}>{name}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="Nama berkas (opsional)"><Input value={filename} onChange={(event) => setFilename(event.target.value)} placeholder="data-artikel.json" /></Field>
        <Field label="Data" hint={'Contoh JSON: [{"id":"artikel-x","title":"Judul"}]'}>
          <Textarea className="min-h-44 font-mono text-xs" value={text} onChange={(event) => setText(event.target.value)} placeholder="Tempel data di sini…" />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy || !text.trim()}><Upload className="h-4 w-4" />{busy ? 'Mengimpor…' : 'Impor rekaman'}</Button>
          <Button type="button" variant="ghost" onClick={() => { setText(''); setResult(null); setError(''); }}>Bersihkan</Button>
        </div>
      </form>
      {error && <p className="mt-4 flex items-start gap-2 text-sm text-rose-300"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
      {result && (
        <div className="mt-4 rounded-xl border border-white/10 bg-navy-950/50 p-4 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={result.status === 'success' ? 'good' : result.status === 'partial' ? 'caution' : 'neutral'}>{result.status}</Badge>
            <span className="text-slate-300">{result.recordCount} rekaman masuk ke {entityType}</span>
          </div>
          {result.errors.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-amber-200">
              {result.errors.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
            </ul>
          )}
        </div>
      )}
    </Card>
  );
}

function ValidationPanel() {
  const [logs, setLogs] = useState<ValidationLog[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleValidate(): Promise<void> {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await validateDatabase();
      setLogs(result);
      setNotice(result.length === 0 ? 'Validasi selesai tanpa temuan.' : `Validasi selesai: ${result.length} temuan.`);
    } catch (cause) {
      setError(`Validasi gagal: ${messageOf(cause)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Validasi database" subtitle="Memeriksa referensi artikel, sumber aturan kecocokan, dan status robots.txt pada registri sumber." icon={<ClipboardList className="h-5 w-5" />} />
      <Button type="button" onClick={() => void handleValidate()} disabled={busy}><ClipboardList className="h-4 w-4" />{busy ? 'Memeriksa…' : 'Jalankan validasi'}</Button>
      {error && <p className="mt-4 flex items-start gap-2 text-sm text-rose-300"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
      {notice && <p className="mt-4 flex items-start gap-2 text-sm text-emerald-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{notice}</p>}
      {logs.length > 0 && (
        <ul className="mt-4 space-y-2">
          {logs.map((log) => (
            <li key={log.id} className="rounded-xl border border-white/10 bg-navy-950/40 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={severityTone(log.severity)}>{log.severity}</Badge>
                <span className="text-xs text-slate-500">{log.rule} · {log.entityType}/{log.entityId}</span>
              </div>
              <p className="mt-2 text-sm text-slate-300">{log.message}</p>
              <p className="mt-1 text-[11px] text-slate-500">{log.createdAt}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function BackupPanel({ onRestored }: { onRestored: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [overwrite, setOverwrite] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [restoreErrors, setRestoreErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function handleExport(): Promise<void> {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const payload = await exportBackup();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `astra-nusantara-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice('Berkas cadangan JSON berhasil diunduh. Kunci enkripsi API sengaja tidak disertakan.');
    } catch (cause) {
      setError(`Ekspor gagal: ${messageOf(cause)}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setNotice('');
    setRestoreErrors([]);
    try {
      const payload = JSON.parse(await file.text()) as BackupPayload;
      if (!payload || typeof payload !== 'object' || !payload.data || typeof payload.checksum !== 'string') {
        throw new Error('Berkas bukan cadangan ASTRA NUSANTARA yang valid.');
      }
      const mode = overwrite ? 'Timpa seluruh data lokal' : 'Gabungkan data cadangan dengan data lokal';
      if (!window.confirm(`${mode} dari ${file.name}? Kunci enkripsi API tidak ikut dipulihkan.`)) return;
      setBusy(true);
      const result = await importBackup(payload, overwrite);
      setRestoreErrors(result.errors);
      setNotice(result.errors.length
        ? `${result.imported} rekaman dipulihkan dengan ${result.errors.length} peringatan.`
        : `Berhasil memulihkan ${result.imported} rekaman.`);
      onRestored();
    } catch (cause) {
      setError(`Pemulihan gagal: ${messageOf(cause)}`);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <Card>
      <CardHeader title="Cadangan dan pemulihan" subtitle="Ekspor seluruh koleksi ke JSON atau pulihkan dari berkas. Kunci API tidak pernah dimasukkan dalam cadangan." icon={<FileJson className="h-5 w-5" />} />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
          <h3 className="font-semibold text-slate-200">Ekspor cadangan</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">Menghasilkan berkas JSON dengan versi skema dan checksum. Koleksi <code>crypto_keys</code> dilewati demi keamanan.</p>
          <Button type="button" className="mt-4" onClick={() => void handleExport()} disabled={busy}><Download className="h-4 w-4" />Unduh JSON</Button>
        </div>
        <div className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
          <h3 className="font-semibold text-slate-200">Pulihkan cadangan</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">Pilih berkas JSON. Konfirmasi akan diminta sebelum penulisan ke database lokal.</p>
          <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={overwrite} onChange={(event) => setOverwrite(event.target.checked)} className="h-4 w-4 accent-amber-400" />
            Timpa tabel yang sudah ada
          </label>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={(event) => void handleFile(event)} className="mt-3 block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border file:border-gold/30 file:bg-gold/10 file:px-3 file:py-2 file:text-gold-200" disabled={busy} />
        </div>
      </div>
      {error && <p className="mt-4 flex items-start gap-2 text-sm text-rose-300"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
      {notice && <p className="mt-4 flex items-start gap-2 text-sm text-emerald-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{notice}</p>}
      {restoreErrors.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-amber-200">
          {restoreErrors.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
        </ul>
      )}
    </Card>
  );
}

function AuditPanel({ logs }: { logs: AuditLog[] }) {
  return (
    <Card>
      <CardHeader title={`Log audit (${logs.length})`} subtitle="Riwayat tindakan lokal, termasuk perubahan konten oleh admin lokal. 100 entri terbaru ditampilkan." icon={<History className="h-5 w-5" />} />
      {logs.length === 0 ? (
        <p className="text-sm text-slate-500">Belum ada aktivitas tercatat.</p>
      ) : (
        <ul className="space-y-2">
          {logs.map((log) => (
            <li key={log.id} className="rounded-xl border border-white/10 bg-navy-950/40 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="gold">{log.action}</Badge>
                <span className="text-xs text-slate-500">{log.entityType}{log.entityId ? ` · ${log.entityId}` : ''}</span>
              </div>
              <p className="mt-2 text-sm text-slate-300">{log.detail}</p>
              <p className="mt-1 text-[11px] text-slate-500">{log.actorName} ({log.actorId}) · {log.createdAt}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function IllustrationPanel({ illustrations }: { illustrations: Illustration[] }) {
  return (
    <Card>
      <CardHeader title={`Ilustrasi (${illustrations.length})`} subtitle="Pratinjau SVG yang disimpan lokal. Data SVG dirender sebagai gambar, bukan sebagai skrip." icon={<ImageIcon className="h-5 w-5" />} />
      {illustrations.length === 0 ? (
        <p className="text-sm text-slate-500">Belum ada ilustrasi.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {illustrations.map((item) => (
            <article key={item.id} className="rounded-xl border border-white/10 bg-navy-950/40 p-3">
              <img
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(item.svg)}`}
                alt={`Pratinjau ilustrasi ${item.name}`}
                className="h-36 w-full rounded-lg border border-white/10 bg-navy-950 object-contain"
              />
              <h3 className="mt-3 font-medium text-slate-200">{item.name}</h3>
              <p className="mt-1 text-xs text-slate-500">{item.slug} · {item.category}</p>
              <p className="mt-1 text-xs text-slate-500">Lisensi: {item.license}</p>
              {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="mt-1 block break-all text-xs text-gold-300 hover:underline">Sumber</a>}
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function Admin() {
  const [activeTab, setActiveTab] = useState<TabId>('ringkasan');
  const [role, setRole] = useState<Role>(readStoredRole);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [interpretations, setInterpretations] = useState<WetonInterpretation[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [categories, setCategories] = useState<KnowledgeCategory[]>([]);
  const [audits, setAudits] = useState<AuditLog[]>([]);
  const [illustrations, setIllustrations] = useState<Illustration[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('astra-admin-role', role);
    } catch {
      // Penyimpanan lokal mungkin tidak tersedia; pilihan tetap berlaku selama sesi ini.
    }
  }, [role]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const [nextStats, nextArticles, nextInterpretations, nextSources, nextCategories, nextAudits, nextIllustrations] = await Promise.all([
        getDatabaseStats(),
        db.knowledge_articles.orderBy('updatedAt').reverse().toArray(),
        db.weton_interpretations.toArray(),
        db.sources.toArray(),
        db.knowledge_categories.toArray(),
        db.audit_logs.orderBy('createdAt').reverse().limit(100).toArray(),
        db.illustrations.toArray(),
      ]);
      setStats(nextStats);
      setArticles(nextArticles);
      setInterpretations(nextInterpretations);
      setSources(nextSources);
      setCategories(nextCategories);
      setAudits(nextAudits);
      setIllustrations(nextIllustrations);
      setLoadError('');
    } catch (cause) {
      setLoadError(`Gagal memuat database lokal: ${messageOf(cause)}`);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleChanged = useCallback(() => {
    void refresh();
  }, [refresh]);

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader
        eyebrow="Pengelolaan data lokal"
        title="Panel Admin"
        description="Kelola artikel, interpretasi, impor data, validasi, cadangan, dan jejak aktivitas di database lokal perangkat ini."
        action={
          <Button type="button" variant="outline" onClick={handleChanged} disabled={refreshing}>
            <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />Muat ulang
          </Button>
        }
      />

      <Card className="mb-5">
        <CardHeader
          title="Peran antarmuka"
          subtitle="Pratinjau tampilan untuk memilih peran."
          icon={<UserCog className="h-5 w-5" />}
        />
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="md:max-w-xs">
            <Field label="Peran tampilan" hint="Disimpan di localStorage dengan kunci astra-admin-role.">
              <Select value={role} onChange={(event) => setRole(event.target.value as Role)}>
                {ROLES.map((value) => <option key={value} value={value}>{value}</option>)}
              </Select>
            </Field>
          </div>
          <div className="flex flex-wrap items-center gap-2 pb-1">
            <Badge tone="caution">Local UI only — BUKAN AUTENTIKASI</Badge>
            <Badge tone="neutral">Peran aktif: {role}</Badge>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-400">
          Pilihan ini hanya mengubah label antarmuka di perangkat Anda. Tidak ada proses login, tidak ada pemeriksaan identitas, tidak ada izin jaringan, dan tidak ada pembatasan aksi sungguhan. Semua tombol tetap berfungsi sebagai Demonstrasi UI lokal. Jangan menganggapnya sebagai autentikasi atau kontrol akses.
        </p>
      </Card>

      {loadError && (
        <Card className="mb-5 border-rose-400/25">
          <p className="flex items-start gap-2 text-sm text-rose-300"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{loadError}</p>
        </Card>
      )}

      <div role="tablist" aria-label="Bagian administrasi" className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm transition',
              activeTab === tab.id
                ? 'border-gold/40 bg-gold/10 text-gold-200'
                : 'border-white/10 bg-white/5 text-slate-400 hover:border-gold/25 hover:text-slate-200',
            )}
          >
            <tab.icon className="h-4 w-4" />{tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'ringkasan' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {Object.entries(stats).map(([label, value]) => (
              <StatCard key={label} label={label} value={value} caption="Data lokal pada perangkat ini" />
            ))}
          </div>
          <Card>
            <CardHeader title="Tentang panel ini" subtitle="Semua perubahan tersimpan di browser melalui Dexie/IndexedDB." icon={<Database className="h-5 w-5" />} />
            <div className="grid gap-4 text-sm leading-relaxed text-slate-400 md:grid-cols-2">
              <p>Gunakan tab di atas untuk mengelola konten, mengimpor rekaman, menjalankan validasi, mengunduh cadangan, dan membaca log audit. Tidak ada permintaan jaringan yang dilakukan oleh panel ini selain saat Anda menghubungkan penyedia AI di halaman Astra AI.</p>
              <p>Peran yang dipilih di atas bersifat kosmetik. Panel ini tidak melakukan autentikasi, tidak memverifikasi identitas, dan tidak memberi hak akses tertentu.</p>
            </div>
            <Disclaimer className="mt-5" />
          </Card>
        </div>
      )}

      {activeTab === 'artikel' && <ArticleManager articles={articles} categories={categories} onChanged={handleChanged} />}
      {activeTab === 'interpretasi' && <InterpretationManager items={interpretations} onChanged={handleChanged} />}
      {activeTab === 'sumber' && <SourceRegistry sources={sources} />}
      {activeTab === 'impor' && <ImportPanel onChanged={handleChanged} />}
      {activeTab === 'validasi' && <ValidationPanel />}
      {activeTab === 'cadangan' && <BackupPanel onRestored={handleChanged} />}
      {activeTab === 'audit' && <AuditPanel logs={audits} />}
      {activeTab === 'ilustrasi' && <IllustrationPanel illustrations={illustrations} />}
    </div>
  );
}
