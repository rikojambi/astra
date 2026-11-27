import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn('rounded-2xl border border-gold/15 bg-navy-900/70 p-5 shadow-panel backdrop-blur-sm', className)}>{children}</section>;
}

export function CardHeader({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: ReactNode }) {
  return (
    <header className="mb-4 flex items-start gap-3">
      {icon && <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/25 bg-gold/10 text-gold-300">{icon}</span>}
      <div>
        <h2 className="font-display text-xl text-gold-200">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
      </div>
    </header>
  );
}

export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'good' | 'neutral' | 'caution' | 'gold'; className?: string }) {
  const tones = {
    good: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
    neutral: 'border-cosmic-400/30 bg-cosmic-500/10 text-cosmic-400',
    caution: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    gold: 'border-gold/30 bg-gold/10 text-gold-200',
  };
  return <span className={cn('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium', tones[tone], className)}>{children}</span>;
}

export function Button({ className, variant = 'primary', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'outline' }) {
  const variants = {
    primary: 'bg-gradient-to-r from-gold-400 to-gold-600 text-navy-950 hover:brightness-110',
    ghost: 'border border-white/10 bg-white/5 text-slate-200 hover:border-gold/30 hover:text-gold-200',
    outline: 'border border-gold/35 bg-transparent text-gold-200 hover:bg-gold/10',
  };
  return <button className={cn('inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50', variants[variant], className)} {...props} />;
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn('min-h-11 w-full rounded-xl border border-white/10 bg-navy-950/70 px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-gold/50 focus:ring-2 focus:ring-gold/10', className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn('min-h-24 w-full rounded-xl border border-white/10 bg-navy-950/70 px-3.5 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-gold/50 focus:ring-2 focus:ring-gold/10', className)} {...props} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn('min-h-11 w-full rounded-xl border border-white/10 bg-navy-950/70 px-3.5 text-sm text-slate-100 outline-none focus:border-gold/50', className)} {...props} />;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-slate-500">{hint}</span>}
    </label>
  );
}

export function Disclaimer({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3.5 text-xs leading-relaxed text-amber-100/80', className)}>
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
      <p>Semua interpretasi adalah tradisi, kepercayaan, dan hiburan. Bukan fakta ilmiah, bukan penentu nasib, dan tidak menjamin hasil hubungan atau keputusan hidup.</p>
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="animate-fade-up">
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.28em] text-gold-400">{eyebrow}</p>}
        <h1 className="font-display text-3xl leading-tight text-gold-100 md:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, caption }: { label: string; value: string | number; caption?: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-2 font-display text-3xl text-gold-200">{value}</p>
      {caption && <p className="mt-1 text-xs text-slate-500">{caption}</p>}
    </Card>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-navy-950/40 p-8 text-center">
      <p className="font-display text-lg text-slate-300">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{description}</p>
    </div>
  );
}
