'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const HALAMAN = [
  { href: '/', label: 'Peta & dashboard', pendek: 'Peta' },
  { href: '/padanan/profil/', label: 'Profil syarikat', pendek: 'Profil' },
  { href: '/padanan/analisis/', label: 'Analisis padanan', pendek: 'Analisis' },
];

const PAPARAN = [
  { href: '/', label: 'BPENJ', nota: 'Paparan BPENJ: peta dan dashboard' },
  { href: '/padanan/tender/', label: 'MNC', nota: 'Paparan MNC: buka dan urus tender' },
  { href: '/padanan/pks/', label: 'PKS', nota: 'Paparan PKS: lihat tender berkaitan' },
];

export default function NavUtama() {
  const laluan = usePathname() ?? '/';
  if (laluan.startsWith('/masuk')) return null;
  const aktif = (href: string) => (href === '/' ? laluan === '/' : laluan.startsWith(href.replace(/\/$/, '')));
  const pautan = (h: (typeof HALAMAN)[number]) => (
    <Link
      key={h.href}
      href={h.href}
      aria-current={aktif(h.href) ? 'page' : undefined}
      className={`relative rounded-lg px-3 py-2 text-[14px] font-bold whitespace-nowrap transition-colors ${aktif(h.href) ? 'text-kren' : 'text-white/80 hover:text-white'}`}
    >
      <span className="hidden sm:inline">{h.label}</span><span className="sm:hidden">{h.pendek}</span>
    </Link>
  );
  return (
    <nav className="sticky top-0 z-30 bg-navy text-white shadow-[0_6px_20px_-12px_rgb(0_43_91/0.7)]">
      <div className="mx-auto flex h-[68px] max-w-[1880px] items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3 whitespace-nowrap">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-kren text-[15px] font-black tracking-[-0.03em] text-navy">JS</span>
          <span className="hidden leading-none sm:block">
            <span className="block text-[16px] font-black tracking-[-0.02em] uppercase">Rantaian Johor</span>
            <span className="label-kecil mt-1 block !text-[10px] text-kren">Rantaian bekalan JS-SEZ</span>
          </span>
        </Link>

        <div className="mx-auto hidden items-center gap-1 lg:flex">{HALAMAN.map(pautan)}</div>

        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <div className="flex items-center gap-1 rounded-full bg-white/8 p-1 ring-1 ring-white/12" role="group" aria-label="Tukar paparan">
            <span className="label-kecil hidden px-2 !text-[10px] text-kren xl:inline">Tukar paparan</span>
            {PAPARAN.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                title={p.nota}
                aria-current={aktif(p.href) ? 'page' : undefined}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-extrabold tracking-[0.04em] transition-colors ${aktif(p.href) ? 'bg-kren text-navy' : 'text-white/75 hover:text-white'}`}
              >
                {p.label}
              </Link>
            ))}
          </div>
          <a href="/api/keluar/" className="hidden rounded-full bg-kren px-4 py-2 text-[12.5px] font-extrabold text-navy transition-colors hover:bg-[#ffe34d] sm:inline-block">Keluar</a>
        </div>
      </div>
      <div className="flex h-10 items-center gap-1 overflow-x-auto border-t border-white/10 px-2 lg:hidden">
        {HALAMAN.map(pautan)}
        <a href="/api/keluar/" className="ml-auto rounded-lg px-3 py-2 text-[14px] font-bold whitespace-nowrap text-white/70 sm:hidden">Keluar</a>
      </div>
    </nav>
  );
}
