import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen, CalendarDays, ChartNoAxesCombined, CircleDot, Compass, Home, Info, Moon,
  Search, Sparkles, Sun, UserRound, UsersRound, X,
} from 'lucide-react';
import { useAppStore } from '@/store/app';
import { searchEverything } from '@/lib/utils/search';
import { cn } from '@/lib/utils/cn';

const NAV = [
  { to: '/', label: 'Beranda', icon: Home },
  { to: '/weton', label: 'Kalkulator Weton', icon: CircleDot },
  { to: '/weton/encyclopedia', label: 'Ensiklopedia Weton', icon: BookOpen },
  { to: '/compatibility', label: 'Kecocokan', icon: UsersRound },
  { to: '/zodiac', label: 'Zodiak Barat', icon: Sparkles },
  { to: '/shio', label: 'Shio & Wu Xing', icon: Compass },
  { to: '/birth-chart', label: 'Birth Chart', icon: ChartNoAxesCombined },
  { to: '/calendar', label: 'Kalender Kosmik', icon: CalendarDays },
  { to: '/knowledge', label: 'Pengetahuan', icon: BookOpen },
  { to: '/profile', label: 'Profil Saya', icon: UserRound },
  { to: '/ai', label: 'Astra AI', icon: Sparkles },
  { to: '/admin', label: 'Admin', icon: ChartNoAxesCombined },
] as const;

const MOBILE_NAV = [
  { to: '/', label: 'Beranda', icon: Home },
  { to: '/weton', label: 'Weton', icon: CircleDot },
  { to: '/calendar', label: 'Kalender', icon: CalendarDays },
  { to: '/knowledge', label: 'Ilmu', icon: BookOpen },
  { to: '/profile', label: 'Profil', icon: UserRound },
] as const;

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3">
      <img src="/icons/astra-mark.svg" alt="Logo ASTRA NUSANTARA" className="h-11 w-11 rounded-xl border border-gold/25" />
      <div>
        <p className="font-display text-lg leading-none tracking-wide text-gold-200">ASTRA</p>
        <p className="text-[10px] uppercase tracking-[0.24em] text-slate-500">Nusantara</p>
      </div>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme, searchOpen, setSearchOpen, largeTouchTargets, setLargeTouchTargets } = useAppStore();
  const [query, setQuery] = useState('');
  const hits = useMemo(() => searchEverything(query), [query]);

  useEffect(() => {
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname, setSearchOpen]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setSearchOpen]);

  return (
    <div className="cosmic-grid star-field min-h-screen">
      <div className="mx-auto flex w-full max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-gold/10 bg-navy-950/55 px-5 py-6 backdrop-blur-xl lg:flex">
          <Logo />
          <nav className="mt-8 flex-1 space-y-1 overflow-y-auto pb-4">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
                  isActive ? 'border border-gold/25 bg-gold/10 text-gold-200' : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200',
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="space-y-2 border-t border-white/10 pt-4 text-xs text-slate-500">
            <button type="button" onClick={() => void setLargeTouchTargets(!largeTouchTargets)} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-white/5">
              <span>Mode sentuhan besar</span>
              <span className={cn('h-5 w-9 rounded-full p-0.5 transition', largeTouchTargets ? 'bg-gold-500' : 'bg-white/15')}>
                <span className={cn('block h-4 w-4 rounded-full bg-white transition', largeTouchTargets && 'translate-x-4')} />
              </span>
            </button>
            <p className="px-2">Versi 1.0 · Offline-first · Data lokal</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-gold/10 bg-navy-950/75 backdrop-blur-xl">
            <div className="flex items-center gap-3 px-4 py-3 md:px-7">
              <div className="lg:hidden"><Logo /></div>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="ml-auto flex min-h-10 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-slate-500 transition hover:border-gold/30 md:max-w-md"
              >
                <Search className="h-4 w-4" />
                <span className="truncate">Cari weton, zodiak, shio, artikel…</span>
                <kbd className="ml-auto hidden rounded border border-white/10 px-1.5 py-0.5 text-[10px] md:block">Ctrl K</kbd>
              </button>
              <button type="button" aria-label="Ganti tema" onClick={() => void setTheme(theme === 'dark' ? 'light' : 'dark')} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-gold-300 transition hover:border-gold/30">
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <Link to="/about" aria-label="Tentang aplikasi" className="hidden h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-400 transition hover:border-gold/30 md:grid">
                <Info className="h-4 w-4" />
              </Link>
            </div>
          </header>

          <main className="px-4 pb-28 pt-7 md:px-7 lg:pb-12">{children}</main>
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gold/15 bg-navy-950/95 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {MOBILE_NAV.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => cn('flex flex-col items-center gap-1 py-2.5 text-[10px]', isActive ? 'text-gold-300' : 'text-slate-500')}>
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-navy-950/80 p-4 pt-[12vh] backdrop-blur-sm" onClick={() => setSearchOpen(false)}>
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-gold/25 bg-navy-900 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-white/10 p-4">
              <Search className="h-5 w-5 text-gold-300" />
              <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari weton, zodiak, shio, artikel…" className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500" />
              <button type="button" aria-label="Tutup pencarian" onClick={() => setSearchOpen(false)} className="text-slate-500 hover:text-slate-200"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {hits.length === 0 ? (
                <p className="p-6 text-center text-sm text-slate-500">{query ? 'Tidak ada hasil lokal.' : 'Mulai ketik untuk mencari seluruh ensiklopedia.'}</p>
              ) : hits.map((hit) => (
                <button key={`${hit.type}-${hit.id}`} type="button" onClick={() => { navigate(hit.href); setSearchOpen(false); }} className="flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-white/5">
                  <span className="mt-1 rounded-md border border-gold/20 bg-gold/5 px-2 py-0.5 text-[10px] uppercase tracking-wider text-gold-300">{hit.type}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-slate-100">{hit.title}</span>
                    <span className="line-clamp-1 block text-xs text-slate-500">{hit.snippet}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
