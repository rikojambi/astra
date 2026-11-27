import { db } from '@/lib/db/schema';

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function getOrCreateKey(): Promise<CryptoKey> {
  const existing = await db.crypto_keys.get('default');
  if (existing?.key) return existing.key;
  if (!globalThis.crypto?.subtle) throw new Error('Browser tidak mendukung Web Crypto API.');
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  await db.crypto_keys.put({ id: 'default', key, createdAt: new Date().toISOString() });
  return key;
}

/** Enkripsi kunci API dengan AES-GCM. CryptoKey dibuat non-extractable. */
export async function encryptSecret(plainText: string): Promise<string> {
  if (!plainText) return '';
  const key = await getOrCreateKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plainText);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return `${toBase64(iv.buffer)}.${toBase64(encrypted)}`;
}

export async function decryptSecret(payload?: string): Promise<string> {
  if (!payload) return '';
  const key = await getOrCreateKey();
  const [ivPart, dataPart] = payload.split('.');
  if (!ivPart || !dataPart) return '';
  try {
    const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(ivPart) }, key, fromBase64(dataPart));
    return new TextDecoder().decode(decrypted);
  } catch {
    return '';
  }
}

export function maskSecret(value: string): string {
  if (!value) return '—';
  if (value.length <= 8) return '••••••••';
  return `${value.slice(0, 4)}••••••••${value.slice(-4)}`;
}
