'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const PAUTAN = [
  { href: '/', label: 'Dashboard Pemain Industri', pendek: 'Dashboard' },
  { href: '/padanan/', label: 'Padanan PKS–MNC', pendek: 'Padanan' },
  { href: '/profil/', label: 'Profil PKS & MNC', pendek: 'Profil' },
  { href: '/tender/', label: 'Tender MNC', pendek: 'Tender' },
];

export default function NavUtama() {
  const laluan = usePathname() ?? '/';
  if (laluan.startsWith('/masuk')) return null;
  const aktif = (href: string) => (href === '/' ? laluan === '/' : laluan.startsWith(href.replace(/\/$/, '')));
  return (
    <nav className="sticky top-0 z-30 border-b border-white/10 bg-[#0a1f36] text-white">
      <div className="mx-auto flex h-12 max-w-[1880px] items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold whitespace-nowrap">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-[#257de0] text-[11px] font-bold">JS</span>
          <span className="hidden text-[14px] sm:inline">Sistem Rantaian Bekalan JS-SEZ</span>
        </Link>
        <div className="ml-auto flex gap-1">
          {PAUTAN.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              aria-current={aktif(p.href) ? 'page' : undefined}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition ${aktif(p.href) ? 'bg-white text-[#0a1f36]' : 'text-[#cfd9e6] hover:bg-white/10'}`}
            >
              <span className="hidden md:inline">{p.label}</span>
              <span className="md:hidden">{p.pendek}</span>
            </Link>
          ))}
          <a href="/api/keluar/" className="rounded-md px-3 py-1.5 text-[13px] text-[#cfd9e6] hover:bg-white/10">Keluar</a>
        </div>
      </div>
    </nav>
  );
}
