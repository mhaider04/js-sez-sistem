'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoJohor from './LogoJohor';

const HALAMAN = [
  { href: '/', label: 'Peta & dashboard', pendek: 'Peta' },
  { href: '/padanan/profil/', label: 'Profil syarikat', pendek: 'Profil' },
  { href: '/padanan/analisis/', label: 'Analisis padanan', pendek: 'Analisis' },
];

const PAPARAN = [
  { href: '/', label: 'BPENJ', nota: 'Paparan BPENJ: peta dan dashboard' },
  { href: '/padanan/mnc/', label: 'MNC', nota: 'Paparan MNC: masuk sebagai MNC, buka dan urus tender' },
  { href: '/padanan/pks/', label: 'PKS', nota: 'Paparan PKS: lihat tender berkaitan' },
];

export default function NavUtama() {
  const laluan = usePathname() ?? '/';
  if (laluan.startsWith('/masuk')) return null;
  const aktif = (href: string) => (href === '/' ? laluan === '/' : laluan.startsWith(href.replace(/\/$/, '')));
  // Halaman tender ialah sebahagian daripada paparan MNC.
  const paparanAktif = (href: string) => aktif(href) || (href === '/padanan/mnc/' && laluan.startsWith('/padanan/tender'));
  const pautan = (h: (typeof HALAMAN)[number]) => (
    <Link
      key={h.href}
      href={h.href}
      aria-current={aktif(h.href) ? 'page' : undefined}
      className={`flex h-full items-center border-b-2 px-3 text-[14.5px] font-medium whitespace-nowrap transition-colors ${aktif(h.href) ? 'border-navy text-ink' : 'border-transparent text-ink-2 hover:text-ink'}`}
    >
      <span className="hidden sm:inline">{h.label}</span><span className="sm:hidden">{h.pendek}</span>
    </Link>
  );
  return (
    <nav className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[1880px] items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3 whitespace-nowrap">
          <LogoJohor className="h-9 w-9 shrink-0" />
          <span className="hidden leading-tight sm:block">
            <span className="block text-[16px] font-semibold">Rantaian Johor</span>
            <span className="block text-[12.5px] text-ink-2">Rantaian bekalan JS-SEZ</span>
          </span>
        </Link>

        <div className="ml-6 hidden h-full items-center gap-2 lg:flex">{HALAMAN.map(pautan)}</div>

        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-[13px] text-ink-2 xl:inline">Tukar paparan</span>
          <div className="flex items-center rounded-md bg-kabus p-1" role="group" aria-label="Tukar paparan">
            {PAPARAN.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                title={p.nota}
                aria-current={paparanAktif(p.href) ? 'page' : undefined}
                className={`rounded px-3.5 py-1.5 text-[13px] font-medium transition-colors ${paparanAktif(p.href) ? 'bg-navy text-white' : 'text-ink-2 hover:text-ink'}`}
              >
                {p.label}
              </Link>
            ))}
          </div>
          <a href="/api/keluar/" className="hidden rounded-md px-3 py-2 text-[14px] font-medium text-ink-2 transition-colors hover:bg-kabus hover:text-ink sm:inline-block">Keluar</a>
        </div>
      </div>
      <div className="flex h-10 items-center gap-1 overflow-x-auto border-t border-line px-2 lg:hidden">
        {HALAMAN.map(pautan)}
        <a href="/api/keluar/" className="ml-auto px-3 py-2 text-[14px] font-medium whitespace-nowrap text-ink-2 sm:hidden">Keluar</a>
      </div>
    </nav>
  );
}
