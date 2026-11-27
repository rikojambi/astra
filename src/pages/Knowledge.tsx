import { useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CircleCheck,
  CircleX,
  Compass,
  Droplets,
  ExternalLink,
  FileText,
  Flower2,
  Layers,
  ListFilter,
  Mountain,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Search,
  Shapes,
  Shuffle,
  Sparkles,
  Telescope,
  Trophy,
  Waves,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, Disclaimer, EmptyState, Input, PageHeader } from '@/components/ui/primitives';
import { cn } from '@/lib/utils/cn';
import { knowledgeArticles, knowledgeCategories } from '@/lib/data/articles';
import { quizQuestions } from '@/lib/data/quiz';
import { randomKnowledge } from '@/lib/utils/search';
import { formatDateId } from '@/lib/utils/date';
import type { KnowledgeArticle, Verification } from '@/types';

const VERIFICATION_LABEL: Record<Verification, string> = {
  verified: 'Terverifikasi',
  'needs-review': 'Perlu tinjauan',
  unverified: 'Belum diverifikasi',
  conflict: 'Sumber bertentangan',
};

const CATEGORY_ICONS: Record<string, ReactNode> = {
  scroll: <ScrollText className="h-4 w-4" />,
  mandala: <Shapes className="h-4 w-4" />,
  stars: <Sparkles className="h-4 w-4" />,
  compass: <Compass className="h-4 w-4" />,
  wheel: <RefreshCw className="h-4 w-4" />,
  lotus: <Flower2 className="h-4 w-4" />,
  geometry: <Shapes className="h-4 w-4" />,
  river: <Waves className="h-4 w-4" />,
  batik: <Layers className="h-4 w-4" />,
  mountain: <Mountain className="h-4 w-4" />,
  astronomy: <Telescope className="h-4 w-4" />,
  comparison: <BadgeCheck className="h-4 w-4" />,
};

const ILLUSTRATION_ICONS: Record<string, ReactNode> = {
  scroll: <ScrollText className="h-5 w-5" />,
  batik: <Layers className="h-5 w-5" />,
  mandala: <Shapes className="h-5 w-5" />,
  stars: <Sparkles className="h-5 w-5" />,
  compass: <Compass className="h-5 w-5" />,
  wheel: <RefreshCw className="h-5 w-5" />,
  lotus: <Flower2 className="h-5 w-5" />,
  river: <Droplets className="h-5 w-5" />,
  mountain: <Mountain className="h-5 w-5" />,
  geometry: <Shapes className="h-5 w-5" />,
};

function verificationBadge(verification?: Verification) {
  const status = verification ?? 'unverified';
  const tone = status === 'verified' ? 'good' : status === 'conflict' ? 'caution' : 'neutral';
  return <Badge tone={tone}>{VERIFICATION_LABEL[status]}</Badge>;
}

function ArticleCard({ article, activeTag, onTag }: { article: KnowledgeArticle; activeTag: string | null; onTag: (tag: string) => void }) {
  const category = knowledgeCategories.find((item) => item.id === article.categoryId);
  return (
    <Card className="flex h-full flex-col gap-3 transition hover:border-gold/35">
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/20 bg-gold/10 text-gold-300" title={`Ilustrasi: ${article.illustration}`}>
          {ILLUSTRATION_ICONS[article.illustration] ?? <BookOpen className="h-5 w-5" />}
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">{verificationBadge(article.verification)}</div>
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-wider text-gold-400">{category?.name ?? 'Pengetahuan'}</p>
        <h3 className="mt-1 font-display text-xl leading-snug text-gold-100">
          <Link to={`/knowledge/${article.slug}`} className="hover:underline hover:underline-offset-4">{article.title}</Link>
        </h3>
      </div>
      <p className="text-sm leading-relaxed text-slate-400">{article.summary}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
        {article.tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onTag(tag)}
            className={cn(
              'rounded-full border px-2 py-0.5 text-[11px] transition',
              activeTag === tag ? 'border-gold/50 bg-gold/15 text-gold-200' : 'border-white/10 bg-white/5 text-slate-400 hover:text-gold-200',
            )}
          >
            {tag}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-white/5 pt-3 text-[11px] text-slate-500">
        <span>Diperbarui {formatDateId(article.updatedAt)}</span>
        <Link to={`/knowledge/${article.slug}`} className="inline-flex items-center gap-1 text-gold-300 hover:underline">
          Baca <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </Card>
  );
}

function QuizWidget() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = quizQuestions[index];

  function restart() {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  function choose(optionIndex: number) {
    if (selected !== null || !question) return;
    setSelected(optionIndex);
    if (optionIndex === question.answer) setScore((value) => value + 1);
  }

  function next() {
    if (!question) return;
    if (index + 1 >= quizQuestions.length) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
  }

  return (
    <Card>
      <CardHeader
        title="Kuis pengetahuan budaya"
        subtitle="Satu soal setiap langkah dengan penjelasan langsung."
        icon={<Trophy className="h-5 w-5" />}
      />
      {finished ? (
        <div className="text-center">
          <Trophy className="mx-auto h-10 w-10 text-gold-300" />
          <p className="mt-3 font-display text-2xl text-gold-200">Skor Anda: {score} / {quizQuestions.length}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">Kuis ini menguji aturan konversi dan konvensi yang dipakai aplikasi, bukan kebenaran tafsir tradisional.</p>
          <Button type="button" className="mt-5" onClick={restart}><RotateCcw className="h-4 w-4" /> Ulangi kuis</Button>
        </div>
      ) : question ? (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>Soal {index + 1} dari {quizQuestions.length}</span>
            <Badge tone="gold">Skor sementara: {score}</Badge>
          </div>
          <p className="text-sm font-semibold leading-relaxed text-slate-200">{question.question}</p>
          <div className="mt-4 grid gap-2">
            {question.options.map((option, optionIndex) => {
              const isAnswer = optionIndex === question.answer;
              const isChosen = optionIndex === selected;
              return (
                <button
                  key={`${question.id}-${optionIndex}`}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => choose(optionIndex)}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition',
                    selected === null && 'border-white/10 bg-white/5 text-slate-200 hover:border-gold/40',
                    selected !== null && !isAnswer && !isChosen && 'border-white/5 bg-white/[0.02] text-slate-500',
                    selected !== null && isAnswer && 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
                    selected !== null && isChosen && !isAnswer && 'border-rose-400/40 bg-rose-400/10 text-rose-200',
                  )}
                >
                  <span>{option}</span>
                  {selected !== null && isAnswer && <CircleCheck className="h-4 w-4 shrink-0" />}
                  {selected !== null && isChosen && !isAnswer && <CircleX className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>
          {selected !== null && (
            <div className="mt-4 rounded-xl border border-gold/20 bg-gold/5 p-3.5 text-xs leading-relaxed text-slate-300">
              <p className="mb-1 font-semibold text-gold-200">{selected === question.answer ? 'Jawaban benar.' : `Jawaban yang benar: ${question.options[question.answer]}.`}</p>
              <p>{question.explanation}</p>
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Button type="button" onClick={restart} variant="ghost"><RotateCcw className="h-4 w-4" /> Mulai ulang</Button>
            <Button type="button" onClick={next} disabled={selected === null}>
              {index + 1 >= quizQuestions.length ? 'Lihat skor' : 'Soal berikutnya'} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </>
      ) : null}
      <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Penjelasan kuis merujuk pada dokumentasi algoritma aplikasi dan tetap merupakan ringkasan budaya, bukan ramalan.
      </p>
    </Card>
  );
}

export default function Knowledge() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [showAllTags, setShowAllTags] = useState(false);

  const allTags = useMemo(() => Array.from(new Set(knowledgeArticles.flatMap((article) => article.tags))).sort((a, b) => a.localeCompare(b, 'id')), []);
  const visibleTags = showAllTags ? allTags : allTags.slice(0, 18);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return knowledgeArticles.filter((article) => {
      const matchesQuery = !needle || [article.title, article.summary, ...article.tags].some((value) => value.toLowerCase().includes(needle));
      const matchesCategory = categoryId === 'all' || article.categoryId === categoryId;
      const matchesTag = !activeTag || article.tags.includes(activeTag);
      return matchesQuery && matchesCategory && matchesTag;
    });
  }, [query, categoryId, activeTag]);

  function handleRandom() {
    const hit = randomKnowledge();
    navigate(hit.href);
  }

  return (
    <>
      <PageHeader
        eyebrow="Pustaka"
        title="Pusat Pengetahuan"
        description="Dua belas kategori dan dua puluh enam artikel tentang penanggalan, mitologi, serta batas antara astronomi dan astrologi."
        action={<Button type="button" onClick={handleRandom}><Shuffle className="h-4 w-4" /> Artikel acak</Button>}
      />

      <Card className="mb-6">
        <CardHeader title="Cari artikel" subtitle="Pencarian mencakup judul, ringkasan, dan tag." icon={<Search className="h-5 w-5" />} />
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Contoh: weton, Imlek, Placidus"
            className="pl-10"
            aria-label="Cari artikel"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => { setActiveTag(null); setShowAllTags(false); }}
            className={cn(
              'rounded-full border px-2.5 py-1 text-[11px] transition',
              !activeTag ? 'border-gold/50 bg-gold/15 text-gold-200' : 'border-white/10 bg-white/5 text-slate-400 hover:text-gold-200',
            )}
          >
            Semua tag
          </button>
          {visibleTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag((current) => (current === tag ? null : tag))}
              className={cn(
                'rounded-full border px-2.5 py-1 text-[11px] transition',
                activeTag === tag ? 'border-gold/50 bg-gold/15 text-gold-200' : 'border-white/10 bg-white/5 text-slate-400 hover:text-gold-200',
              )}
            >
              {tag}
            </button>
          ))}
          {allTags.length > visibleTags.length && (
            <button type="button" onClick={() => setShowAllTags(true)} className="rounded-full border border-cosmic-400/30 px-2.5 py-1 text-[11px] text-cosmic-400">
              +{allTags.length - visibleTags.length} tag lainnya
            </button>
          )}
        </div>
      </Card>

      <div className="mb-6">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gold-200">
          <ListFilter className="h-4 w-4" /> Kategori ({knowledgeCategories.length})
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <button
            type="button"
            onClick={() => setCategoryId('all')}
            className={cn(
              'flex items-center justify-between gap-2 rounded-xl border p-3 text-left text-xs transition',
              categoryId === 'all' ? 'border-gold/50 bg-gold/10 text-gold-200' : 'border-white/10 bg-navy-900/60 text-slate-300 hover:border-gold/30',
            )}
          >
            <span className="flex items-center gap-2"><BookOpen className="h-4 w-4" /> Semua kategori</span>
            <span className="text-slate-500">{knowledgeArticles.length}</span>
          </button>
          {knowledgeCategories.map((category) => {
            const count = knowledgeArticles.filter((article) => article.categoryId === category.id).length;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setCategoryId(category.id)}
                title={category.description}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-xl border p-3 text-left text-xs transition',
                  categoryId === category.id ? 'border-gold/50 bg-gold/10 text-gold-200' : 'border-white/10 bg-navy-900/60 text-slate-300 hover:border-gold/30',
                )}
              >
                <span className="flex items-center gap-2">{CATEGORY_ICONS[category.icon] ?? <FileText className="h-4 w-4" />} {category.name}</span>
                <span className="text-slate-500">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs text-slate-400">Menampilkan {filtered.length} dari {knowledgeArticles.length} artikel</p>
        {(activeTag || categoryId !== 'all' || query) && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => { setQuery(''); setCategoryId('all'); setActiveTag(null); }}
          >
            Reset filter
          </Button>
        )}
      </div>
      {filtered.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((article) => <ArticleCard key={article.id} article={article} activeTag={activeTag} onTag={setActiveTag} />)}
        </div>
      ) : (
        <EmptyState title="Tidak ada artikel yang cocok" description="Ubah kata kunci, pilih kategori lain, atau hapus filter tag." />
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Daftar isi ensiklopedia" subtitle="Dua belas kategori yang menjadi kerangka seluruh artikel." icon={<BookOpen className="h-5 w-5" />} />
          <ul className="grid gap-3 sm:grid-cols-2">
            {knowledgeCategories.map((category) => (
              <li key={category.id}>
                <button type="button" onClick={() => setCategoryId(category.id)} className="text-left text-sm text-gold-300 hover:underline">
                  {category.name}
                </button>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{category.description}</p>
              </li>
            ))}
          </ul>
        </Card>
        <QuizWidget />
      </div>

      <Disclaimer className="mt-6" />
    </>
  );
}
