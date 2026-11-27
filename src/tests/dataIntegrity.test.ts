import { describe, expect, it } from 'vitest';
import { sourceRegistry, citationMap } from '@/lib/data/sources';
import { knowledgeArticles, knowledgeCategories } from '@/lib/data/articles';
import { quizQuestions } from '@/lib/data/quiz';
import { searchEverything, randomKnowledge, ALL_SEARCH_HITS } from '@/lib/utils/search';
import { wukuList } from '@/lib/data/elements';
import { wetonInterpretations } from '@/lib/data/wetonInterpretations';

describe('Integritas data lokal', () => {
  it('semua sitasi menunjuk ke sumber yang terdaftar', () => {
    const ids = new Set(sourceRegistry.map((source) => source.id));
    expect(ids.size).toBe(sourceRegistry.length);
    for (const source of sourceRegistry) {
      expect(source.url).toMatch(/^https?:\/\//);
      expect(source.license).toBeTruthy();
    }
    for (const [entity, sources] of Object.entries(citationMap)) {
      expect(entity).toBeTruthy();
      for (const sourceId of sources) expect(ids.has(sourceId), `${entity} → ${sourceId}`).toBe(true);
    }
  });

  it('artikel memiliki referensi, kategori, dan relasi yang valid', () => {
    const categoryIds = new Set(knowledgeCategories.map((category) => category.id));
    const articleIds = new Set(knowledgeArticles.map((article) => article.id));
    expect(knowledgeCategories).toHaveLength(12);
    expect(new Set(knowledgeArticles.map((article) => article.slug)).size).toBe(knowledgeArticles.length);
    for (const article of knowledgeArticles) {
      expect(categoryIds.has(article.categoryId)).toBe(true);
      expect(article.references.length).toBeGreaterThan(0);
      expect(article.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const related of article.related) expect(articleIds.has(related), `${article.id} → ${related}`).toBe(true);
    }
  });

  it('kuis memiliki jawaban yang valid', () => {
    expect(quizQuestions.length).toBeGreaterThanOrEqual(15);
    expect(new Set(quizQuestions.map((question) => question.id)).size).toBe(quizQuestions.length);
    for (const question of quizQuestions) {
      expect(question.answer).toBeGreaterThanOrEqual(0);
      expect(question.answer).toBeLessThan(question.options.length);
      expect(question.explanation).toBeTruthy();
    }
  });

  it('mencari seluruh ensiklopedia dan memilih artikel acak', () => {
    expect(searchEverything('Selasa Kliwon').some((hit) => hit.type === 'weton')).toBe(true);
    expect(searchEverything('Imlek').some((hit) => hit.type === 'article')).toBe(true);
    expect(searchEverything('Aries').some((hit) => hit.type === 'zodiac')).toBe(true);
    expect(searchEverything('')).toHaveLength(0);
    expect(ALL_SEARCH_HITS.length).toBeGreaterThan(80);
    expect(randomKnowledge().type).toBe('article');
  });

  it('data pendukung tidak kosong', () => {
    expect(wukuList).toHaveLength(30);
    expect(wetonInterpretations.length).toBeGreaterThan(0);
    for (const interpretation of wetonInterpretations) {
      expect(interpretation.sourceIds.length).toBeGreaterThan(0);
      expect(interpretation.text).toBeTruthy();
    }
  });
});
