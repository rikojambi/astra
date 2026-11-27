import { db, type Illustration, type ZodiacInterpretation, type ZodiacProfile } from '@/lib/db/schema';
import { wetonDays, wetonPasaran, wetonProfiles } from '@/lib/data/weton';
import { wetonInterpretations } from '@/lib/data/wetonInterpretations';
import { sourceRegistry, citationMap } from '@/lib/data/sources';
import { compatibilityRules } from '@/lib/data/compatibilityRules';
import { zodiacSigns } from '@/lib/data/zodiac';
import { chineseZodiac } from '@/lib/data/chineseZodiac';
import { chineseElements, wukuList } from '@/lib/data/elements';
import { knowledgeArticles, knowledgeCategories } from '@/lib/data/articles';
import { chineseNewYearForDate, computeChineseProfile } from '@/lib/calendar/chinese';
import { addDaysISO } from '@/lib/utils/date';
import type { ChineseZodiacYear, SourceCitation, WetonPasaran } from '@/types';

const NOW = '2026-11-27';

function svgMotif(color: string, accent: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><radialGradient id="g"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="#081226"/></radialGradient></defs><rect width="400" height="300" rx="24" fill="url(#g)"/><g fill="none" stroke="${color}" stroke-width="2" opacity=".8"><circle cx="200" cy="150" r="96"/><circle cx="200" cy="150" r="64"/><path d="M104 150c32-42 64-42 96 0s64 42 96 0M200 54c-42 32-42 64 0 96s42 64 0 96"/></g><circle cx="200" cy="150" r="9" fill="${color}"/></svg>`;
}

function buildIllustrations(): Illustration[] {
  return [
    { id: 'ill-mandala', name: 'Mandala Kosmik', slug: 'mandala', category: 'ornament', svg: svgMotif('#e2ad47', '#6d28d9'), license: 'Dibuat untuk aplikasi', updatedAt: NOW },
    { id: 'ill-batik', name: 'Batik Parang', slug: 'batik', category: 'ornament', svg: svgMotif('#c9922c', '#1d3566'), license: 'Dibuat untuk aplikasi', updatedAt: NOW },
    { id: 'ill-wheel', name: 'Roda Zodiak', slug: 'wheel', category: 'diagram', svg: svgMotif('#a78bfa', '#0d1b38'), license: 'Dibuat untuk aplikasi', updatedAt: NOW },
    { id: 'ill-stars', name: 'Peta Bintang', slug: 'stars', category: 'diagram', svg: svgMotif('#f6dfa0', '#14264d'), license: 'Dibuat untuk aplikasi', updatedAt: NOW },
    { id: 'ill-scroll', name: 'Naskah', slug: 'scroll', category: 'document', svg: svgMotif('#eecb73', '#081226'), license: 'Dibuat untuk aplikasi', updatedAt: NOW },
  ];
}

function buildChineseYears(): ChineseZodiacYear[] {
  const result: ChineseZodiacYear[] = [];
  for (let year = 1900; year <= 2050; year += 1) {
    const start = chineseNewYearForDate(`${year}-06-01`);
    const nextStart = chineseNewYearForDate(`${year + 1}-06-01`);
    const profile = computeChineseProfile(start);
    result.push({
      id: `cny-${year}`,
      ganZhi: profile.ganZhiYear,
      animalId: profile.animalId,
      elementId: profile.elementId,
      gregorianYear: year,
      startDate: start,
      endDate: addDaysISO(nextStart, -1),
      sourceIds: ['src-lunar-js', 'src-6tail-api'],
      verification: 'verified',
      createdAt: NOW,
      updatedAt: NOW,
    });
  }
  return result;
}

function buildZodiacProfiles(): ZodiacProfile[] {
  return zodiacSigns.map((sign) => ({
    id: `zprofile-${sign.id}`,
    signId: sign.id,
    locale: 'id',
    tagline: sign.tagline,
    description: sign.description,
    updatedAt: NOW,
  }));
}

function buildZodiacInterpretations(): ZodiacInterpretation[] {
  const domains = [
    'communication', 'social', 'love', 'career', 'workEnvironment', 'mythology', 'history',
  ] as const;
  return zodiacSigns.flatMap((sign) => domains.map((domain) => ({
    id: `zinterp-${sign.id}-${domain}`,
    signId: sign.id,
    domain,
    text: sign[domain],
    sourceIds: sign.sourceIds,
    verification: sign.verification,
  })));
}

function buildCitations(): SourceCitation[] {
  return Object.entries(citationMap).flatMap(([entityId, sourceIds]) =>
    sourceIds.map((sourceId) => ({
      id: `cite-${entityId}-${sourceId}`,
      sourceId,
      entityType: entityId.startsWith('article-') ? 'knowledge_article' : entityId.startsWith('weton-') ? 'weton' : entityId.startsWith('zodiac-') ? 'zodiac' : entityId.startsWith('chinese-') ? 'chinese' : 'general',
      entityId,
      claim: 'Metadata rujukan untuk entitas ini; lihat catatan verifikasi pada sumber.',
      createdAt: NOW,
    })),
  );
}

export async function seedDatabase(): Promise<void> {
  const chineseYears = buildChineseYears();
  const citations = buildCitations();

  await db.transaction(
    'rw',
    [
      db.users, db.user_profiles, db.weton_days, db.weton_pasaran, db.weton_profiles,
      db.weton_interpretations, db.wuku, db.zodiac_signs, db.zodiac_profiles,
      db.zodiac_interpretations, db.chinese_zodiac, db.chinese_zodiac_years,
      db.chinese_elements, db.compatibility_rules, db.knowledge_categories,
      db.knowledge_articles, db.sources, db.source_citations, db.ai_settings,
      db.app_settings, db.illustrations, db.audit_logs,
    ],
    async () => {
      const ensure = async <T, Key>(table: { count(): Promise<number>; bulkPut(items: T[]): Promise<Key> }, items: T[]) => {
        if ((await table.count()) === 0 && items.length) await table.bulkPut(items);
      };

      await ensure(db.users, [{
        id: 'local-user', name: 'Pengguna Lokal', email: 'local@astra.local',
        role: 'Super Admin' as const, createdAt: NOW, updatedAt: NOW,
      }]);
      await ensure(db.weton_days, wetonDays);
      await ensure(db.weton_pasaran, wetonPasaran as unknown as WetonPasaran[]);
      await ensure(db.weton_profiles, wetonProfiles);
      await ensure(db.weton_interpretations, wetonInterpretations);
      await ensure(db.wuku, wukuList);
      await ensure(db.zodiac_signs, zodiacSigns);
      await ensure(db.zodiac_profiles, buildZodiacProfiles());
      await ensure(db.zodiac_interpretations, buildZodiacInterpretations());
      await ensure(db.chinese_zodiac, chineseZodiac);
      await ensure(db.chinese_zodiac_years, chineseYears);
      await ensure(db.chinese_elements, chineseElements);
      await ensure(db.compatibility_rules, compatibilityRules);
      await ensure(db.knowledge_categories, knowledgeCategories);
      await ensure(db.knowledge_articles, knowledgeArticles);
      await ensure(db.sources, sourceRegistry);
      await ensure(db.source_citations, citations);
      await ensure(db.illustrations, buildIllustrations());

      if ((await db.app_settings.count()) === 0) {
        await db.app_settings.put({
          id: 'default', theme: 'dark', language: 'id', largeTouchTargets: false,
          localOnly: true, createdAt: NOW, updatedAt: NOW,
        });
      }
      if ((await db.ai_settings.count()) === 0) {
        await db.ai_settings.put({
          id: 'default', provider: 'none', baseUrl: '', model: '', temperature: 0.4,
          maxTokens: 1024, enabled: false, createdAt: NOW, updatedAt: NOW,
        });
      }
      if ((await db.audit_logs.count()) === 0) {
        await db.audit_logs.put({
          id: `seed-${Date.now()}`, actorId: 'system', actorName: 'Sistem',
          action: 'seed-database', entityType: 'database', detail: 'Seed data awal dimuat dari sumber tervalidasi dan editorial.',
          createdAt: NOW,
        });
      }
    },
  );
}

export async function getDatabaseStats(): Promise<Record<string, number>> {
  const entries = await Promise.all([
    ['weton', db.weton_profiles.count()],
    ['wuku', db.wuku.count()],
    ['zodiak', db.zodiac_signs.count()],
    ['shio', db.chinese_zodiac.count()],
    ['tahun shio', db.chinese_zodiac_years.count()],
    ['artikel', db.knowledge_articles.count()],
    ['sumber', db.sources.count()],
    ['aturan', db.compatibility_rules.count()],
    ['ilustrasi', db.illustrations.count()],
  ].map(async ([label, count]) => [label, await count] as const));
  return Object.fromEntries(entries);
}
