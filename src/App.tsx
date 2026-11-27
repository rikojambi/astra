import { useEffect, useRef, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/store/app';
import { Card, Disclaimer, PageHeader } from '@/components/ui/primitives';
import Home from '@/pages/Home';
import WetonCalculator from '@/pages/WetonCalculator';
import WetonEncyclopedia from '@/pages/WetonEncyclopedia';
import WetonDetail from '@/pages/WetonDetail';
import Compatibility from '@/pages/Compatibility';
import Zodiac from '@/pages/Zodiac';
import Shio from '@/pages/Shio';
import BirthChart from '@/pages/BirthChart';
import Calendar from '@/pages/Calendar';
import Knowledge from '@/pages/Knowledge';
import KnowledgeDetail from '@/pages/KnowledgeDetail';
import Profile from '@/pages/Profile';
import Admin from '@/pages/Admin';
import Ai from '@/pages/Ai';
import About from '@/pages/About';

function LoadingScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#050914] text-slate-300">
      <div className="text-center">
        <img src="/icons/astra-mark.svg" alt="" className="mx-auto h-20 w-20 animate-pulse rounded-2xl border border-gold/25" />
        <p className="mt-5 font-display text-2xl text-gold-200">ASTRA NUSANTARA</p>
        <p className="mt-2 text-xs uppercase tracking-[0.3em] text-slate-500">Menyiapkan data lokal…</p>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <>
      <PageHeader eyebrow="404" title="Halaman tidak ditemukan" description="Rute yang Anda cari tidak tersedia dalam ensiklopedia lokal ini." />
      <Card>
        <Link to="/" className="text-sm text-gold-300 underline underline-offset-4">Kembali ke beranda</Link>
      </Card>
      <Disclaimer className="mt-5" />
    </>
  );
}

function UpdateNotice() {
  const [visible, setVisible] = useState(false);
  const hadController = useRef(false);
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    hadController.current = Boolean(navigator.serviceWorker.controller);
    const handler = () => {
      if (hadController.current) setVisible(true);
      hadController.current = true;
    };
    navigator.serviceWorker.addEventListener('controllerchange', handler);
    return () => navigator.serviceWorker.removeEventListener('controllerchange', handler);
  }, []);
  if (!visible) return null;
  return (
    <div className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-gold/30 bg-navy-900 px-4 py-2 text-sm text-gold-200 shadow-xl lg:bottom-5">
      Versi baru tersedia.{' '}
      <button type="button" onClick={() => window.location.reload()} className="font-semibold underline underline-offset-4">Muat ulang</button>
    </div>
  );
}

export default function App() {
  const ready = useAppStore((state) => state.ready);
  const initialize = useAppStore((state) => state.initialize);
  useEffect(() => {
    void initialize();
  }, [initialize]);

  if (!ready) return <LoadingScreen />;

  return (
    <AppShell>
      <UpdateNotice />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/weton" element={<WetonCalculator />} />
        <Route path="/weton/encyclopedia" element={<WetonEncyclopedia />} />
        <Route path="/weton/:id" element={<WetonDetail />} />
        <Route path="/compatibility" element={<Compatibility />} />
        <Route path="/zodiac" element={<Zodiac />} />
        <Route path="/shio" element={<Shio />} />
        <Route path="/birth-chart" element={<BirthChart />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/knowledge" element={<Knowledge />} />
        <Route path="/knowledge/:slug" element={<KnowledgeDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/ai" element={<Ai />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppShell>
  );
}
