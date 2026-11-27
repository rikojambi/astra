import { db } from '@/lib/db/schema';
import { decryptSecret } from '@/lib/ai/crypto';
import { searchEverything } from '@/lib/utils/search';
import type { AiSettings } from '@/types';

export interface AiAnswer {
  text: string;
  references: string[];
  mode: 'provider' | 'local-fallback' | 'disabled';
}

export const AI_DISCLAIMER =
  'Astra AI menjelaskan data budaya/astrologi sebagai tradisi dan hiburan. Jawaban tidak dapat dijadikan kepastian, nasihat medis/legal/finansial, atau prediksi ilmiah.';

async function getSettings(): Promise<AiSettings> {
  const settings = await db.ai_settings.get('default');
  return settings ?? {
    id: 'default', provider: 'none', baseUrl: '', model: '', temperature: 0.4,
    maxTokens: 1024, enabled: false,
  };
}

export async function buildLocalContext(query: string): Promise<{ text: string; references: string[] }> {
  const hits = searchEverything(query, 6);
  const articles = await db.knowledge_articles.limit(4).toArray();
  const lines = hits.map((hit) => `- ${hit.title}: ${hit.snippet} (${hit.href})`);
  for (const article of articles) {
    if (article.title.toLowerCase().includes(query.toLowerCase())) {
      lines.push(`- ${article.title}: ${article.summary}`);
    }
  }
  return {
    text: lines.join('\n') || 'Tidak ada entri lokal yang cocok.',
    references: hits.map((hit) => hit.href),
  };
}

function systemPrompt(context: string): string {
  return `Kamu adalah asisten ensiklopedia ASTRA NUSANTARA. Jawab dalam bahasa Indonesia. Jelaskan weton, zodiak, dan shio sebagai kepercayaan/tradisi/hiburan, bukan fakta ilmiah. Jangan membuat prediksi pasti atau klaim medis/legal/finansial. Jika data tidak tersedia, katakan demikian. Sertakan daftar sumber bila relevant.\n\nKonteks lokal:\n${context}\n\nCatatan: ${AI_DISCLAIMER}`;
}

async function callGemini(settings: AiSettings, key: string, prompt: string): Promise<string> {
  const url = `${settings.baseUrl.replace(/\/$/, '') || 'https://generativelanguage.googleapis.com/v1beta'}/models/${encodeURIComponent(settings.model || 'gemini-2.0-flash')}:generateContent?key=${encodeURIComponent(key)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: settings.temperature, maxOutputTokens: settings.maxTokens },
    }),
  });
  if (!response.ok) throw new Error(`Gemini error ${response.status}`);
  const data = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  return data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';
}

async function callOpenAICompatible(settings: AiSettings, key: string, prompt: string): Promise<string> {
  const base = settings.baseUrl.replace(/\/$/, '') || 'https://api.openai.com/v1';
  const response = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: settings.model || 'gpt-4o-mini',
      messages: [{ role: 'system', content: systemPrompt('') }, { role: 'user', content: prompt }],
      temperature: settings.temperature,
      max_tokens: settings.maxTokens,
    }),
  });
  if (!response.ok) throw new Error(`Provider error ${response.status}`);
  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content ?? '';
}

async function callOllama(settings: AiSettings, prompt: string): Promise<string> {
  const base = settings.baseUrl.replace(/\/$/, '') || 'http://localhost:11434';
  const response = await fetch(`${base}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: settings.model || 'llama3.2', prompt, stream: false, options: { temperature: settings.temperature, num_predict: settings.maxTokens } }),
  });
  if (!response.ok) throw new Error(`Ollama error ${response.status}`);
  const data = await response.json() as { response?: string };
  return data.response ?? '';
}

export async function askAstra(query: string): Promise<AiAnswer> {
  const settings = await getSettings();
  const context = await buildLocalContext(query);
  if (!settings.enabled || settings.provider === 'none') {
    return {
      text: `Mode AI tidak aktif. Berikut entri lokal yang relevan:\n\n${context.text}\n\n${AI_DISCLAIMER}`,
      references: context.references,
      mode: 'local-fallback',
    };
  }

  const key = await decryptSecret(settings.apiKeyEncrypted);
  const prompt = `${systemPrompt(context.text)}\n\nPertanyaan pengguna: ${query}`;
  try {
    let text = '';
    if (settings.provider === 'gemini') text = await callGemini(settings, key, prompt);
    else if (settings.provider === 'openai-compatible') text = await callOpenAICompatible(settings, key, prompt);
    else text = await callOllama(settings, prompt);
    return { text: text || 'Provider tidak mengembalikan jawaban.', references: context.references, mode: 'provider' };
  } catch (error) {
    return {
      text: `Provider AI tidak dapat dihubungi (${error instanceof Error ? error.message : 'error tidak diketahui'}). Pencarian lokal tetap tersedia:\n\n${context.text}\n\n${AI_DISCLAIMER}`,
      references: context.references,
      mode: 'local-fallback',
    };
  }
}
