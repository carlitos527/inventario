import { type ReactNode } from 'react';
import Sidebar from '@/components/Sidebar';
import NotificationBell from '@/components/NotificationBell';
import type { Route } from '@/lib/router';

export default function Layout({
  children,
  current,
}: {
  children: ReactNode;
  current: Route;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar current={current} />
      <main className="md:ml-72 pb-20 md:pb-0 min-h-screen">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-100 md:hidden">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <span className="font-bold text-slate-800">LECOR</span>
            <NotificationBell />
          </div>
        </header>
        <div className="hidden md:flex fixed top-4 right-6 z-40">
          <NotificationBell />
        </div>
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
