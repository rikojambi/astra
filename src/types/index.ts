export type Verification = 'verified' | 'needs-review' | 'unverified' | 'conflict';
export type Locale = 'id' | 'en';
export type Role = 'Super Admin' | 'Editor' | 'Researcher' | 'User';

export interface EntityBase {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  verification?: Verification;
  sourceIds?: string[];
}

export interface User extends EntityBase {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface UserProfile extends EntityBase {
  id: string;
  userId?: string;
  name: string;
  birthDate: string;
  birthTime?: string;
  birthPlace?: string;
  timezone?: string;
  latitude?: number;
  longitude?: number;
  localOnly: boolean;
  favoriteWetonIds: string[];
  history: CalculationHistoryItem[];
}

export interface CalculationHistoryItem {
  id: string;
  type: 'weton' | 'western' | 'chinese' | 'combined' | 'compatibility' | 'birth-chart';
  label: string;
  value: string;
  createdAt: string;
}

export interface WetonDay {
  id: number;
  name: string;
  javanese: string;
  neptu: number;
  symbol: string;
  meaning: string;
}

export interface WetonPasaran {
  id: number;
  name: string;
  krama: string;
  neptu: number;
  element: string;
  color: string;
  direction: string;
  posture: string;
}

export interface WetonProfile extends EntityBase {
  id: string;
  dayId: number;
  pasaranId: number;
  totalNeptu: number;
  title: string;
  summary: string;
  positiveTraits: string[];
  developmentTraits: string[];
  lifePotentials: string[];
  socialRelations: string[];
  career: string[];
  fortune: string[];
  partner: string[];
  challenges: string[];
}

export interface WetonInterpretation extends EntityBase {
  id: string;
  wetonId: string;
  school: string;
  domain: string;
  text: string;
  sourceIds: string[];
}

export interface JavaneseDateRecord extends EntityBase {
  id: string;
  date: string;
  dayName: string;
  pasaran: string;
  wuku: string;
  ajYear: number;
  wulan: string;
  dina: number;
  taun: string;
  windu: string;
  lambang: string;
  kurup: string;
  nobleDay?: string;
  speculative: boolean;
  sadwara: string;
  hastawara: string;
  dasawara: string;
}

export interface Wuku {
  id: number;
  name: string;
  meaning: string;
}

export type Element = 'Fire' | 'Earth' | 'Air' | 'Water';
export type Modality = 'Cardinal' | 'Fixed' | 'Mutable';

export interface ZodiacSign extends EntityBase {
  id: string;
  name: string;
  nameId: string;
  symbol: string;
  period: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  element: Element;
  modality: Modality;
  ruler: string;
  color: string;
  tagline: string;
  description: string;
  traits: string[];
  strengths: string[];
  weaknesses: string[];
  communication: string;
  social: string;
  love: string;
  career: string;
  workEnvironment: string;
  compatible: string[];
  challenging: string[];
  mythology: string;
  history: string;
  funFacts: string[];
  sources: string[];
}

export interface ChineseElement {
  id: 'wood' | 'fire' | 'earth' | 'metal' | 'water';
  name: string;
  nameId: string;
  pinyin: string;
  color: string;
  season: string;
  direction: string;
  character: string;
  productive: string;
  controlling: string;
  yinYangNotes: string;
}

export interface ChineseZodiac extends EntityBase {
  id: string;
  name: string;
  nameId: string;
  mandarin: string;
  pinyin: string;
  symbol: string;
  order: number;
  branch: string;
  element: string;
  years: number[];
  traits: string[];
  positives: string[];
  challenges: string[];
  social: string;
  career: string;
  finance: string;
  compatible: string[];
  incompatible: string[];
  mythology: string;
  originStory: string;
  history: string;
  facts: string[];
}

export interface ChineseZodiacYear extends EntityBase {
  id: string;
  ganZhi: string;
  animalId: string;
  elementId: string;
  gregorianYear: number;
  startDate: string;
  endDate: string;
}

export interface CompatibilityRule extends EntityBase {
  id: string;
  system: 'weton' | 'western' | 'chinese';
  method: string;
  name: string;
  formula: string;
  description: string;
  outcomes: Record<string, { label: string; meaning: string; tone: 'good' | 'neutral' | 'caution' }>;
  sourceIds: string[];
  notes: string;
  implemented: boolean;
}

export interface CompatibilityResult extends EntityBase {
  id: string;
  system: 'weton' | 'western' | 'chinese' | 'combined';
  profileA: string;
  profileB: string;
  method: string;
  score: number;
  label: string;
  explanation: string;
  alternatives: Array<{ method: string; label: string; explanation: string }>;
  notes?: string;
}

export interface BirthChart extends EntityBase {
  id: string;
  profileId?: string;
  input: {
    birthDate: string;
    birthTime?: string;
    place: string;
    timezone: string;
    latitude: number;
    longitude: number;
  };
  houseSystem: 'Placidus' | 'Equal';
  timeCertainty: 'exact' | 'approximate' | 'time-unknown';
  planets: Array<{ name: string; sign: string; longitude: number; degreeInSign: number; retrogradationNote?: string }>;
  ascendant?: { sign: string; longitude: number };
  midheaven?: { sign: string; longitude: number };
  houses: Array<{ number: number; sign: string; cusp: number }>;
  aspects: Array<{ a: string; b: string; type: string; orb: number }>;
  warnings: string[];
}

export type HoroscopePeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type HoroscopeCategory = 'general' | 'career' | 'finance' | 'social' | 'love' | 'growth';

export interface HoroscopeContent extends EntityBase {
  id: string;
  date: string;
  period: HoroscopePeriod;
  signSystem: 'western' | 'chinese';
  signId: string;
  category: HoroscopeCategory;
  text: string;
  sourceStatus: 'editorial-local' | 'imported' | 'needs-review';
}

export interface KnowledgeCategory extends EntityBase {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
}

export interface KnowledgeArticle extends EntityBase {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  categoryId: string;
  illustration: string;
  references: string[];
  author: string;
  updatedAt: string;
  tags: string[];
  related: string[];
  language: Locale;
}

export interface Source extends EntityBase {
  id: string;
  name: string;
  url: string;
  type: 'api' | 'dataset' | 'rss' | 'website' | 'documentation' | 'book' | 'manual';
  language: string;
  credibility: 'high' | 'medium' | 'low';
  license: string;
  status: 'active' | 'needs-review' | 'blocked' | 'archived';
  fetchedAt?: string;
  verificationNote: string;
  robotsRespected: boolean;
}

export interface SourceCitation extends EntityBase {
  id: string;
  sourceId: string;
  entityType: string;
  entityId: string;
  claim: string;
}

export interface DataImport extends EntityBase {
  id: string;
  format: 'json' | 'csv' | 'markdown' | 'manual' | 'bulk';
  filename?: string;
  status: 'success' | 'partial' | 'failed';
  recordCount: number;
  errors: string[];
  createdAt: string;
}

export interface ValidationLog extends EntityBase {
  id: string;
  entityType: string;
  entityId: string;
  rule: string;
  severity: 'info' | 'warning' | 'error';
  message: string;
  createdAt: string;
}

export interface AiSettings extends EntityBase {
  id: 'default';
  provider: 'gemini' | 'openai-compatible' | 'ollama' | 'none';
  apiKeyEncrypted?: string;
  baseUrl: string;
  model: string;
  temperature: number;
  maxTokens: number;
  enabled: boolean;
}

export interface AppSettings extends EntityBase {
  id: 'default';
  theme: 'dark' | 'light';
  language: Locale;
  largeTouchTargets: boolean;
  localOnly: boolean;
  lastSync?: string;
}

export interface AuditLog extends EntityBase {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string;
  detail: string;
  createdAt: string;
}

export interface CombinedProfile {
  name: string;
  birthDate: string;
  weton: {
    label: string;
    neptu: number;
    summary: string;
    traits: string[];
    element: string;
  };
  western: {
    id: string;
    name: string;
    element: Element;
    modality: Modality;
    traits: string[];
    summary: string;
  };
  chinese: {
    id: string;
    name: string;
    ganZhi: string;
    element: string;
    traits: string[];
    summary: string;
    lunarDate: string;
  };
  sharedTraits: string[];
  differences: Array<{ system: string; note: string }>;
  summary: string;
}
