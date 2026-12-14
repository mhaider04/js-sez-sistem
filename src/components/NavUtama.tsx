'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const PAUTAN = [
  { href: '/', label: 'Dashboard Pemain Industri', pendek: 'Dashboard' },
  { href: '/padanan/', label: 'Padanan PKS–MNC', pendek: 'Padanan' },
];

export default function NavUtama() {
  const laluan = usePathname() ?? '/';
  if (laluan.startsWith('/masuk')) return null;
  const aktif = (href: string) => (href === '/' ? laluan === '/' : laluan.startsWith(href.replace(/\/$/, '')));
  return (
    <nav className="sticky top-0 z-30 bg-navy text-white">
      <div className="mx-auto flex h-[52px] max-w-[1880px] items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 whitespace-nowrap">
          <span className="font-display grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-kren text-[13px] font-extrabold text-navy">JS</span>
          <span className="font-display hidden text-[15px] font-semibold tracking-[-0.01em] sm:inline">Rantaian Bekalan JS-SEZ</span>
        </Link>
        <div className="ml-auto flex items-center gap-1">
          {PAUTAN.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              aria-current={aktif(p.href) ? 'page' : undefined}
              className={`rounded-lg px-3 py-1.5 text-[13.5px] font-medium transition-colors ${aktif(p.href) ? 'bg-white/12 text-white ring-1 ring-white/20' : 'text-white/70 hover:bg-white/8 hover:text-white'}`}
            >
              <span className="hidden md:inline">{p.label}</span>
              <span className="md:hidden">{p.pendek}</span>
            </Link>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-white/15 sm:block" aria-hidden />
          <a href="/api/keluar/" className="rounded-lg px-3 py-1.5 text-[13.5px] text-white/70 transition-colors hover:bg-white/8 hover:text-white">Keluar</a>
        </div>
      </div>
      <div className="laluan-kapal h-[3px]" aria-hidden />
    </nav>
  );
}
