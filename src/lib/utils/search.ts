import { chineseZodiac } from '@/lib/data/chineseZodiac';
import { knowledgeArticles } from '@/lib/data/articles';
import { wetonProfiles } from '@/lib/data/weton';
import { zodiacSigns } from '@/lib/data/zodiac';
import { wukuList } from '@/lib/data/elements';

export interface SearchHit {
  id: string;
  type: 'weton' | 'zodiac' | 'shio' | 'article' | 'wuku';
  title: string;
  snippet: string;
  href: string;
}

const wetonHits: SearchHit[] = wetonProfiles.map((profile) => ({
  id: profile.id,
  type: 'weton',
  title: profile.title || profile.id.replace(/-/g, ' '),
  snippet: profile.summary,
  href: `/weton/${profile.id}`,
}));
const zodiacHits: SearchHit[] = zodiacSigns.map((sign) => ({
  id: sign.id, type: 'zodiac', title: sign.nameId, snippet: sign.tagline, href: `/zodiac?sign=${sign.id}`,
}));
const shioHits: SearchHit[] = chineseZodiac.map((animal) => ({
  id: animal.id, type: 'shio', title: animal.nameId, snippet: animal.traits.join(', '), href: `/shio?animal=${animal.id}`,
}));
const articleHits: SearchHit[] = knowledgeArticles.map((article) => ({
  id: article.id, type: 'article', title: article.title, snippet: article.summary, href: `/knowledge/${article.slug}`,
}));
const wukuHits: SearchHit[] = wukuList.map((wuku) => ({
  id: `wuku-${wuku.id}`, type: 'wuku', title: `Wuku ${wuku.name}`, snippet: wuku.meaning, href: `/calendar?wuku=${wuku.id}`,
}));

export const ALL_SEARCH_HITS = [...wetonHits, ...zodiacHits, ...shioHits, ...articleHits, ...wukuHits];

export function searchEverything(query: string, limit = 12): SearchHit[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return ALL_SEARCH_HITS
    .map((hit) => {
      const title = hit.title.toLowerCase();
      const snippet = hit.snippet.toLowerCase();
      const score = title.includes(needle) ? 2 : snippet.includes(needle) ? 1 : 0;
      return { hit, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.hit);
}

export function randomKnowledge(): SearchHit {
  const pool = articleHits.length ? articleHits : ALL_SEARCH_HITS;
  return pool[Math.floor(Math.random() * pool.length)];
}
