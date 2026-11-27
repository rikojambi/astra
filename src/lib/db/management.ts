import { COLLECTION_NAMES, db, type CollectionName } from '@/lib/db/schema';
import type { DataImport, ValidationLog } from '@/types';

export const SCHEMA_VERSION = 1;

export interface BackupPayload {
  schemaVersion: number;
  exportedAt: string;
  checksum: string;
  data: Record<string, unknown[]>;
}

function simpleChecksum(value: string): string {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export async function exportBackup(): Promise<BackupPayload> {
  const data: Record<string, unknown[]> = {};
  for (const name of COLLECTION_NAMES) {
    if (name === 'crypto_keys') continue; // kunci enkripsi sengaja tidak diekspor.
    data[name] = await db.table(name).toArray();
  }
  const body = JSON.stringify(data);
  return {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    checksum: simpleChecksum(body),
    data,
  };
}

export async function importBackup(payload: BackupPayload, overwrite = false): Promise<{ imported: number; errors: string[] }> {
  const errors: string[] = [];
  if (payload.schemaVersion !== SCHEMA_VERSION) errors.push(`Versi skema ${payload.schemaVersion} tidak cocok dengan aplikasi (${SCHEMA_VERSION}).`);
  if (simpleChecksum(JSON.stringify(payload.data)) !== payload.checksum) errors.push('Checksum tidak cocok; file mungkin rusak.');
  if (errors.length) return { imported: 0, errors };

  let imported = 0;
  await db.transaction('rw', COLLECTION_NAMES.filter((name) => name !== 'crypto_keys').map((name) => db.table(name)), async () => {
    for (const name of COLLECTION_NAMES) {
      if (name === 'crypto_keys' || !Array.isArray(payload.data[name])) continue;
      if (overwrite) await db.table(name).clear();
      await db.table(name).bulkPut(payload.data[name] as never[]);
      imported += payload.data[name].length;
    }
  });
  await logAudit('system', 'Sistem', 'restore-backup', 'database', `${imported} rekaman dipulihkan.`);
  return { imported, errors };
}

export async function logAudit(actorId: string, actorName: string, action: string, entityType: string, detail: string, entityId?: string): Promise<void> {
  await db.audit_logs.put({
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    actorId, actorName, action, entityType, entityId, detail, createdAt: new Date().toISOString(),
  });
}

function csvToObjects(text: string): Record<string, string>[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const cells = line.split(',').map((cell) => cell.trim().replace(/^"|"$/g, ''));
    return Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? '']));
  });
}

export interface ImportOptions {
  format: DataImport['format'];
  entityType: CollectionName;
  text: string;
  filename?: string;
  actorId?: string;
}

export async function importRecords(options: ImportOptions): Promise<DataImport> {
  const id = `import-${Date.now()}`;
  const errors: string[] = [];
  let records: Record<string, unknown>[] = [];

  try {
    if (options.format === 'json') {
      const parsed = JSON.parse(options.text);
      records = Array.isArray(parsed) ? parsed : [parsed];
    } else if (options.format === 'csv') {
      records = csvToObjects(options.text);
    } else if (options.format === 'markdown' || options.format === 'manual') {
      records = options.text.trim().split(/\n\s*---\s*\n/).filter(Boolean).map((block, index) => {
        if (block.trim().startsWith('{')) return JSON.parse(block) as Record<string, unknown>;
        const title = block.split('\n')[0].replace(/^#+\s*/, '').trim();
        return { id: `${options.entityType}-${Date.now()}-${index}`, title, content: block, sourceIds: [] };
      });
    } else {
      errors.push('Format bulk memerlukan file JSON/CSV yang sudah dinormalisasi.');
    }
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Gagal membaca data.');
  }

  records = records.filter((record) => {
    if (!record || typeof record !== 'object') {
      errors.push('Ada rekaman bukan objek yang dilewati.');
      return false;
    }
    if (!record.id) {
      errors.push('Rekaman tanpa id dilewati.');
      return false;
    }
    return true;
  });

  const table = db.table(options.entityType);
  try {
    if (records.length) await table.bulkPut(records as never[]);
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Gagal menulis ke database.');
  }

  const record: DataImport = {
    id,
    format: options.format,
    filename: options.filename,
    status: errors.length === 0 ? 'success' : records.length ? 'partial' : 'failed',
    recordCount: records.length,
    errors,
    createdAt: new Date().toISOString(),
  };
  await db.data_imports.put(record);
  await logAudit(options.actorId ?? 'system', 'Sistem', 'import-data', options.entityType, `${records.length} rekaman: ${record.status}`, id);
  return record;
}

export async function validateDatabase(): Promise<ValidationLog[]> {
  const logs: ValidationLog[] = [];
  const push = (severity: ValidationLog['severity'], rule: string, entityType: string, entityId: string, message: string) => {
    logs.push({ id: `validation-${Date.now()}-${logs.length}`, entityType, entityId, rule, severity, message, createdAt: new Date().toISOString() });
  };

  const articles = await db.knowledge_articles.toArray();
  for (const article of articles) {
    if (!article.references?.length) push('warning', 'reference-required', 'knowledge_article', article.id, 'Artikel tidak memiliki referensi.');
    if (!article.updatedAt) push('warning', 'updated-at-required', 'knowledge_article', article.id, 'Artikel tidak memiliki tanggal pembaruan.');
  }
  const rules = await db.compatibility_rules.toArray();
  for (const rule of rules) {
    if (!rule.sourceIds?.length) push('error', 'source-required', 'compatibility_rule', rule.id, 'Aturan tidak memiliki sumber.');
  }
  const sources = await db.sources.toArray();
  for (const source of sources) {
    if (!source.robotsRespected) push('warning', 'robots-check', 'source', source.id, 'Sumber belum dicek terhadap robots.txt/ketentuan situs.');
  }
  await db.data_validation_logs.bulkPut(logs);
  return logs;
}
