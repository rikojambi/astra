import { type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ChevronRight,
  Compass,
  Download,
  Droplets,
  ExternalLink,
  FileText,
  Flower2,
  Layers,
  Mountain,
  RefreshCw,
  ScrollText,
  Shapes,
  Sparkles,
  TriangleAlert,
  User,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, Disclaimer, PageHeader } from '@/components/ui/primitives';
import { cn } from '@/lib/utils/cn';
import { knowledgeArticles, knowledgeCategories } from '@/lib/data/articles';
import { formatDateId } from '@/lib/utils/date';
import { buildPdfReport } from '@/lib/utils/pdf';
import type { KnowledgeArticle, Verification } from '@/types';

const VERIFICATION_LABEL: Record<Verification, string> = {
  verified: 'Terverifikasi',
  'needs-review': 'Perlu tinjauan',
  unverified: 'Belum diverifikasi',
  conflict: 'Sumber bertentangan',
};

const ILLUSTRATION_ICONS: Record<string, ReactNode> = {
  scroll: <ScrollText className="h-6 w-6" />,
  batik: <Layers className="h-6 w-6" />,
  mandala: <Shapes className="h-6 w-6" />,
  stars: <Sparkles className="h-6 w-6" />,
  compass: <Compass className="h-6 w-6" />,
  wheel: <RefreshCw className="h-6 w-6" />,
  lotus: <Flower2 className="h-6 w-6" />,
  river: <Droplets className="h-6 w-6" />,
  mountain: <Mountain className="h-6 w-6" />,
  geometry: <Shapes className="h-6 w-6" />,
};

function verificationBadge(verification?: Verification) {
  const status = verification ?? 'unverified';
  const tone = status === 'verified' ? 'good' : status === 'conflict' ? 'caution' : 'neutral';
  return <Badge tone={tone}>{VERIFICATION_LABEL[status]}</Badge>;
}

function exportArticle(article: KnowledgeArticle) {
  const paragraphs = article.content.split(/\n\s*\n+/).map((value) => value.trim()).filter(Boolean);
  buildPdfReport(`pengetahuan-${article.slug}.pdf`, article.title, [
    {
      heading: 'Ringkasan',
      paragraphs: [article.summary, `Penulis: ${article.author}. Diperbarui: ${formatDateId(article.updatedAt)}.`, `Status verifikasi: ${VERIFICATION_LABEL[article.verification ?? 'unverified']}.`],
    },
    { heading: 'Isi artikel', paragraphs },
    {
      heading: 'Referensi',
      paragraphs: article.references.length ? article.references.map((reference, index) => `${index + 1}. ${reference}`) : ['Tidak ada referensi yang dicantumkan.'],
    },
    {
      heading: 'Tag dan artikel terkait',
      paragraphs: [`Tag: ${article.tags.join(', ') || 'tidak ada'}.`, 'Catatan: interpretasi budaya adalah tradisi dan hiburan, bukan fakta ilmiah atau penentu nasib.'],
    },
  ]);
}

export default function KnowledgeDetail() {
  const { slug } = useParams<{ slug: string }>();
  const article = knowledgeArticles.find((item) => item.slug === slug);
  const category = article ? knowledgeCategories.find((item) => item.id === article.categoryId) : undefined;
  const related = article
    ? article.related
      .map((id) => knowledgeArticles.find((item) => item.id === id))
      .filter((item): item is KnowledgeArticle => Boolean(item))
    : [];
  const paragraphs = article ? article.content.split(/\n\s*\n+/).map((value) => value.trim()).filter(Boolean) : [];

  if (!article) {
    return (
      <>
        <PageHeader eyebrow="404" title="Artikel tidak ditemukan" description="Tautan artikel mungkin salah atau artikel belum tersedia dalam pustaka lokal." />
        <Card>
          <Link to="/knowledge" className="inline-flex items-center gap-2 text-sm text-gold-300 underline underline-offset-4">
            <ArrowLeft className="h-4 w-4" /> Kembali ke pusat pengetahuan
          </Link>
        </Card>
        <Disclaimer className="mt-6" />
      </>
    );
  }

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link to="/" className="hover:text-gold-300">Beranda</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/knowledge" className="hover:text-gold-300">Pengetahuan</Link>
        {category && (
          <>
            <ChevronRight className="h-3 w-3" />
            <Link to="/knowledge" className="hover:text-gold-300">{category.name}</Link>
          </>
        )}
        <ChevronRight className="h-3 w-3" />
        <span className="text-slate-300">{article.title}</span>
      </nav>

      <PageHeader
        eyebrow={category?.name ?? 'Artikel'}
        title={article.title}
        description={article.summary}
        action={
          <Button type="button" onClick={() => exportArticle(article)}>
            <Download className="h-4 w-4" /> Ekspor PDF
          </Button>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {verificationBadge(article.verification)}
        {article.verification !== 'verified' && (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-200/80">
            <BadgeCheck className="h-3.5 w-3.5" /> Status ini menandakan interpretasi perlu dibaca sebagai tradisi, bukan kepastian.
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
        <Card>
          <CardHeader title="Isi artikel" subtitle="Paragraf asli dipertahankan sebagaimana tersimpan di pustaka." icon={<BookOpen className="h-5 w-5" />} />
          <article className="space-y-4 text-sm leading-7 text-slate-300">
            {paragraphs.map((paragraph, index) => <p key={`${article.id}-paragraph-${index}`}>{paragraph}</p>)}
          </article>
          {article.verification === 'needs-review' && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3.5 text-xs leading-relaxed text-amber-100/80">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <p>Artikel ini berisi ringkasan pembacaan tradisional yang masih perlu tinjauan. Pembaca dianjurkan membandingkan beberapa sumber sebelum menjadikannya acuan.</p>
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Ilustrasi" subtitle="Penanda visual berbasis ikon, bukan emoji." icon={<FileText className="h-5 w-5" />} />
            <div className="flex items-center gap-3 rounded-xl border border-gold/20 bg-gold/5 p-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-gold/20 bg-gold/10 text-gold-300">
                {ILLUSTRATION_ICONS[article.illustration] ?? <BookOpen className="h-6 w-6" />}
              </span>
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500">Nama ilustrasi</p>
                <p className="text-sm font-semibold text-gold-200">{article.illustration}</p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Metadata" subtitle="Identitas dan status artikel." icon={<BadgeCheck className="h-5 w-5" />} />
            <dl className="space-y-3 text-xs">
              <div>
                <dt className="flex items-center gap-1.5 text-slate-500"><User className="h-3.5 w-3.5" /> Penulis</dt>
                <dd className="mt-1 text-slate-200">{article.author}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Diperbarui</dt>
                <dd className="mt-1 text-slate-200">{formatDateId(article.updatedAt)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Status verifikasi</dt>
                <dd className="mt-1">{verificationBadge(article.verification)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Bahasa</dt>
                <dd className="mt-1 uppercase text-slate-200">{article.language}</dd>
              </div>
            </dl>
          </Card>

          <Card>
            <CardHeader title="Tag" subtitle="Klik untuk kembali menjelajah artikel dengan topik yang sama." icon={<BookOpen className="h-5 w-5" />} />
            <div className="flex flex-wrap gap-2">
              {article.tags.length > 0 ? article.tags.map((tag) => (
                <Link key={tag} to="/knowledge" className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:border-gold/40 hover:text-gold-200">
                  #{tag}
                </Link>
              )) : <p className="text-xs text-slate-500">Tidak ada tag.</p>}
            </div>
          </Card>

          <Card>
            <CardHeader title="Referensi" subtitle="Tautan eksternal dibuka di tab baru." icon={<ExternalLink className="h-5 w-5" />} />
            {article.references.length > 0 ? (
              <ol className="space-y-3">
                {article.references.map((reference, index) => (
                  <li key={reference} className="flex gap-2 text-xs leading-relaxed">
                    <span className="text-gold-400">{index + 1}.</span>
                    <a href={reference} target="_blank" rel="noreferrer" className="break-all text-gold-300 hover:underline">{reference}</a>
                  </li>
                ))}
              </ol>
            ) : <p className="text-xs text-slate-500">Tidak ada referensi yang dicantumkan.</p>}
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader title="Artikel terkait" subtitle="Lanjutkan membaca dalam kategori yang saling berhubungan." icon={<ArrowRight className="h-5 w-5" />} />
        {related.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/knowledge/${item.slug}`}
                className={cn('rounded-xl border border-white/10 bg-navy-950/40 p-4 transition hover:border-gold/35')}
              >
                <p className="font-display text-base text-gold-200">{item.title}</p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">{item.summary}</p>
              </Link>
            ))}
          </div>
        ) : <p className="text-xs text-slate-500">Belum ada artikel terkait yang tercatat.</p>}
      </Card>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link to="/knowledge" className="inline-flex items-center gap-2 text-sm text-gold-300 underline underline-offset-4">
          <ArrowLeft className="h-4 w-4" /> Kembali ke pusat pengetahuan
        </Link>
      </div>

      <Disclaimer className="mt-6" />
    </>
  );
}
