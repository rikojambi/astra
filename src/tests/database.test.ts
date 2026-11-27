import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it } from 'vitest';
import { db, COLLECTION_NAMES } from '@/lib/db/schema';
import { getDatabaseStats, seedDatabase } from '@/lib/db/seed';
import { exportBackup, importBackup, importRecords, validateDatabase } from '@/lib/db/management';
import { decryptSecret, encryptSecret, maskSecret } from '@/lib/ai/crypto';

describe('Database lokal, backup, dan keamanan kunci', () => {
  beforeAll(async () => {
    await db.delete();
    await db.open();
    await seedDatabase();
  });

  it('mengisi seluruh koleksi dan data inti', async () => {
    expect(COLLECTION_NAMES).toHaveLength(29);
    const stats = await getDatabaseStats();
    expect(stats.weton).toBe(35);
    expect(stats.zodiak).toBe(12);
    expect(stats.shio).toBe(12);
    expect(stats.artikel).toBeGreaterThan(20);
    expect(stats.sumber).toBeGreaterThan(10);
  });

  it('mengekspor backup yang memiliki checksum valid', async () => {
    const backup = await exportBackup();
    expect(backup.schemaVersion).toBe(1);
    expect(backup.data.knowledge_articles.length).toBeGreaterThan(20);
    expect(backup.checksum).toMatch(/^[0-9a-f]{8}$/);
    await db.knowledge_articles.clear();
    const result = await importBackup(backup);
    expect(result.errors).toHaveLength(0);
    expect(await db.knowledge_articles.count()).toBeGreaterThan(20);
  });

  it('menolak backup yang rusak', async () => {
    const backup = await exportBackup();
    backup.checksum = '00000000';
    const result = await importBackup(backup);
    expect(result.imported).toBe(0);
    expect(result.errors.join(' ')).toContain('Checksum');
  });

  it('mengimpor CSV dan JSON serta mencatat log', async () => {
    const csv = await importRecords({
      format: 'csv',
      entityType: 'knowledge_articles',
      text: 'id,slug,title,summary\narticle-import,article-import,Artikel Impor,Ringkasan impor',
    });
    expect(csv.status).toBe('success');
    expect(csv.recordCount).toBe(1);
    const json = await importRecords({
      format: 'json',
      entityType: 'knowledge_articles',
      text: JSON.stringify({ id: 'article-import-json', slug: 'article-import-json', title: 'Impor JSON', summary: 'Ringkasan' }),
    });
    expect(json.status).toBe('success');
    expect(await db.data_imports.count()).toBeGreaterThanOrEqual(2);
  });

  it('mencatat hasil validasi database', async () => {
    const logs = await validateDatabase();
    expect(Array.isArray(logs)).toBe(true);
    expect(await db.data_validation_logs.count()).toBeGreaterThanOrEqual(logs.length);
  });

  it('mengenkripsi kunci API dan menyamarkannya di UI', async () => {
    const encrypted = await encryptSecret('sk-test-rahasia-123');
    expect(encrypted).not.toContain('sk-test');
    expect(await decryptSecret(encrypted)).toBe('sk-test-rahasia-123');
    expect(maskSecret('sk-test-rahasia-123')).toContain('••••');
    expect(maskSecret('')).toBe('—');
  });
});
