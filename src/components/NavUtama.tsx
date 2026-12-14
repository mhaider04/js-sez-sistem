'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Peranan = 'pelawat' | 'pentadbir' | 'mnc' | 'syarikat';
const SEMUA: Peranan[] = ['pelawat', 'pentadbir', 'mnc', 'syarikat'];
const PAUTAN: { href: string; label: string; pendek: string; untuk: Peranan[]; luas?: boolean }[] = [
  { href: '/', label: 'Utama', pendek: 'Utama', untuk: SEMUA, luas: true },
  { href: '/peta/', label: 'Paparan BPENJ', pendek: 'Peta', untuk: SEMUA },
  { href: '/keperluan/', label: 'Posting MNC', pendek: 'Posting', untuk: ['pentadbir', 'mnc'] },
  { href: '/keperluan/', label: 'Peluang', pendek: 'Peluang', untuk: ['syarikat'] },
  { href: '/profil/', label: 'Profil', pendek: 'Profil', untuk: ['mnc', 'syarikat'] },
  { href: '/pentadbir/', label: 'Pentadbir', pendek: 'Pentadbir', untuk: ['pentadbir'] },
];
const LABEL_PERANAN: Record<Peranan, string> = { pelawat: 'Belum pilih peranan', pentadbir: 'Pentadbir', mnc: 'MNC', syarikat: 'PKS' };

export default function NavUtama({ peranan, pengguna }: { peranan: Peranan | null; pengguna: string | null }) {
  const laluan = usePathname() ?? '/';
  if (laluan.startsWith('/masuk') || !peranan) return null;
  const aktif = (href: string) => (href === '/' ? laluan === '/' : laluan.startsWith(href.replace(/\/$/, '')));
  return (
    <nav className="sticky top-0 z-30 bg-[#081a33]/95 text-white shadow-[0_1px_0_rgb(255_255_255/0.06)] backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1880px] items-center gap-2 px-3 sm:gap-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-[#3b8bff] to-[#0e9384] text-[12px] font-extrabold tracking-tight shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]">RJ</span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-[14px] font-bold tracking-tight">Portal Rantaian Johor</span>
            <span className="block text-[10.5px] font-medium tracking-wide text-[#8fa6c2]">Dibangunkan oleh UTM</span>
          </span>
        </Link>
        <div className="ml-auto flex min-w-0 items-center gap-1">
          {PAUTAN.filter((p) => p.untuk.includes(peranan)).map((p) => (
            <Link
              key={p.label}
              href={p.href}
              aria-current={aktif(p.href) ? 'page' : undefined}
              className={`relative rounded-lg px-2 py-2 text-[12.5px] font-semibold whitespace-nowrap transition sm:px-3 sm:text-[13px] ${p.luas ? 'hidden sm:block' : ''} ${aktif(p.href) ? 'bg-white/12 text-white' : 'text-[#b9c7d9] hover:bg-white/8 hover:text-white'}`}
            >
              <span className="hidden xl:inline">{p.label}</span>
              <span className="xl:hidden">{p.pendek}</span>
              {aktif(p.href) && <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-[#3b8bff]" />}
            </Link>
          ))}
          <span className="mx-2 hidden h-6 w-px bg-white/15 lg:block" />
          <Link href="/pilih/" className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-1 hover:bg-white/8" title="Tukar peranan demo">
            <span className="grid size-7 place-items-center rounded-full bg-white/12 text-[11px] font-bold uppercase">{peranan === 'pelawat' ? '?' : (pengguna ?? '?').slice(0, 2)}</span>
            <span className="hidden leading-tight lg:block">
              <span className="block max-w-[160px] truncate text-[12px] font-semibold">{peranan === 'pelawat' ? 'Pilih peranan' : pengguna}</span>
              <span className="block text-[10.5px] text-[#8fa6c2]">{LABEL_PERANAN[peranan]} · tukar</span>
            </span>
          </Link>
          <a href="/api/keluar/" className="hidden shrink-0 rounded-lg px-3 py-2 sm:block text-[13px] font-semibold whitespace-nowrap text-[#b9c7d9] hover:bg-white/8 hover:text-white">Keluar</a>
        </div>
      </div>
    </nav>
  );
}
