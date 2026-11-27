import Dexie, { type Table } from 'dexie';
import type {
  AiSettings, AppSettings, AuditLog, BirthChart, ChineseElement, ChineseZodiac,
  ChineseZodiacYear, CompatibilityResult, CompatibilityRule, DataImport, HoroscopeContent,
  JavaneseDateRecord, KnowledgeArticle, KnowledgeCategory, Source, SourceCitation,
  User, UserProfile, ValidationLog, WetonDay, WetonInterpretation, WetonPasaran, WetonProfile, Wuku, ZodiacSign,
} from '@/types';

export interface ZodiacProfile {
  id: string;
  signId: string;
  locale: string;
  tagline: string;
  description: string;
  updatedAt?: string;
}

export interface ZodiacInterpretation {
  id: string;
  signId: string;
  domain: string;
  text: string;
  sourceIds?: string[];
  verification?: string;
}

export interface CryptoKeyRecord {
  id: 'default' | string;
  key: CryptoKey;
  createdAt: string;
}

export interface Illustration {
  id: string;
  name: string;
  slug: string;
  category: string;
  svg: string;
  license: string;
  sourceUrl?: string;
  updatedAt?: string;
}

export interface AstraDatabase extends Dexie {
  users: Table<User, string>;
  user_profiles: Table<UserProfile, string>;
  weton_days: Table<WetonDay, number>;
  weton_pasaran: Table<WetonPasaran, number>;
  weton_profiles: Table<WetonProfile, string>;
  weton_interpretations: Table<WetonInterpretation, string>;
  javanese_calendar: Table<JavaneseDateRecord, string>;
  wuku: Table<Wuku, number>;
  zodiac_signs: Table<ZodiacSign, string>;
  zodiac_profiles: Table<ZodiacProfile, string>;
  zodiac_interpretations: Table<ZodiacInterpretation, string>;
  chinese_zodiac: Table<ChineseZodiac, string>;
  chinese_zodiac_years: Table<ChineseZodiacYear, string>;
  chinese_elements: Table<ChineseElement, string>;
  compatibility_rules: Table<CompatibilityRule, string>;
  compatibility_results: Table<CompatibilityResult, string>;
  birth_charts: Table<BirthChart, string>;
  horoscope_content: Table<HoroscopeContent, string>;
  knowledge_articles: Table<KnowledgeArticle, string>;
  knowledge_categories: Table<KnowledgeCategory, string>;
  sources: Table<Source, string>;
  source_citations: Table<SourceCitation, string>;
  data_imports: Table<DataImport, string>;
  data_validation_logs: Table<ValidationLog, string>;
  ai_settings: Table<AiSettings, string>;
  app_settings: Table<AppSettings, string>;
  audit_logs: Table<AuditLog, string>;
  illustrations: Table<Illustration, string>;
  crypto_keys: Table<CryptoKeyRecord, string>;
}

class AstraDexie extends Dexie implements AstraDatabase {
  users!: Table<User, string>;
  user_profiles!: Table<UserProfile, string>;
  weton_days!: Table<WetonDay, number>;
  weton_pasaran!: Table<WetonPasaran, number>;
  weton_profiles!: Table<WetonProfile, string>;
  weton_interpretations!: Table<WetonInterpretation, string>;
  javanese_calendar!: Table<JavaneseDateRecord, string>;
  wuku!: Table<Wuku, number>;
  zodiac_signs!: Table<ZodiacSign, string>;
  zodiac_profiles!: Table<ZodiacProfile, string>;
  zodiac_interpretations!: Table<ZodiacInterpretation, string>;
  chinese_zodiac!: Table<ChineseZodiac, string>;
  chinese_zodiac_years!: Table<ChineseZodiacYear, string>;
  chinese_elements!: Table<ChineseElement, string>;
  compatibility_rules!: Table<CompatibilityRule, string>;
  compatibility_results!: Table<CompatibilityResult, string>;
  birth_charts!: Table<BirthChart, string>;
  horoscope_content!: Table<HoroscopeContent, string>;
  knowledge_articles!: Table<KnowledgeArticle, string>;
  knowledge_categories!: Table<KnowledgeCategory, string>;
  sources!: Table<Source, string>;
  source_citations!: Table<SourceCitation, string>;
  data_imports!: Table<DataImport, string>;
  data_validation_logs!: Table<ValidationLog, string>;
  ai_settings!: Table<AiSettings, string>;
  app_settings!: Table<AppSettings, string>;
  audit_logs!: Table<AuditLog, string>;
  illustrations!: Table<Illustration, string>;
  crypto_keys!: Table<CryptoKeyRecord, string>;

  constructor() {
    super('astra-nusantara');
    this.version(1).stores({
      users: 'id,email,role,createdAt',
      user_profiles: 'id,userId,birthDate,updatedAt',
      weton_days: 'id,name,neptu',
      weton_pasaran: 'id,name,neptu',
      weton_profiles: 'id,dayId,pasaranId,totalNeptu',
      weton_interpretations: 'id,wetonId,school,domain,verification',
      javanese_calendar: 'id,date,ajYear,wuku,pasaran',
      wuku: 'id,name',
      zodiac_signs: 'id,name,element,modality',
      zodiac_profiles: 'id,signId,locale',
      zodiac_interpretations: 'id,signId,domain',
      chinese_zodiac: 'id,name,order',
      chinese_zodiac_years: 'id,ganZhi,animalId,elementId,startDate,endDate',
      chinese_elements: 'id,name,pinyin',
      compatibility_rules: 'id,system,method,verification',
      compatibility_results: 'id,system,profileA,profileB,createdAt',
      birth_charts: 'id,profileId,createdAt',
      horoscope_content: 'id,date,period,signSystem,signId,category',
      knowledge_articles: 'id,categoryId,slug,updatedAt,verification',
      knowledge_categories: 'id,slug',
      sources: 'id,url,type,status,license',
      source_citations: 'id,sourceId,entityType,entityId',
      data_imports: 'id,format,status,createdAt',
      data_validation_logs: 'id,entityType,entityId,severity,createdAt',
      ai_settings: 'id,provider',
      app_settings: 'id',
      audit_logs: 'id,actorId,action,entityType,createdAt',
      illustrations: 'id,slug,category,updatedAt',
      crypto_keys: 'id,createdAt',
    });
  }
}

export const db = new AstraDexie();

export const COLLECTION_NAMES = [
  'users', 'user_profiles', 'weton_days', 'weton_pasaran', 'weton_profiles',
  'weton_interpretations', 'javanese_calendar', 'wuku', 'zodiac_signs',
  'zodiac_profiles', 'zodiac_interpretations', 'chinese_zodiac',
  'chinese_zodiac_years', 'chinese_elements', 'compatibility_rules',
  'compatibility_results', 'birth_charts', 'horoscope_content',
  'knowledge_articles', 'knowledge_categories', 'sources', 'source_citations',
  'data_imports', 'data_validation_logs', 'ai_settings', 'app_settings',
  'audit_logs', 'illustrations', 'crypto_keys',
] as const;

export type CollectionName = (typeof COLLECTION_NAMES)[number];
