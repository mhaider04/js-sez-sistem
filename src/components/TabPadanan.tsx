'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TAB = [
  { href: '/padanan/profil/', label: 'Profil syarikat', nota: 'PKS dan MNC' },
  { href: '/padanan/tender/', label: 'Paparan MNC', nota: 'buka tender' },
  { href: '/padanan/pks/', label: 'Paparan PKS', nota: 'lihat peluang' },
  { href: '/padanan/analisis/', label: 'Analisis padanan', nota: 'data soal selidik' },
];

export default function TabPadanan() {
  const laluan = usePathname() ?? '';
  return (
    <div className="sticky top-[55px] z-20 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-12 max-w-[1880px] items-stretch gap-1 overflow-x-auto px-4 sm:gap-2 sm:px-6" role="tablist">
        {TAB.map((t) => {
          const aktif = laluan.startsWith(t.href.replace(/\/$/, ''));
          return (
            <Link
              key={t.href}
              href={t.href}
              role="tab"
              aria-selected={aktif}
              className={`relative flex items-center gap-2 px-3 text-[14px] whitespace-nowrap transition-colors ${aktif ? 'font-semibold text-navy' : 'text-ink-2 hover:text-ink'}`}
            >
              {t.label}
              <span className={`hidden rounded-full px-2 py-0.5 text-[11.5px] font-normal lg:inline ${aktif ? 'bg-selat-muda text-selat-gelap' : 'bg-kabus text-ink-2'}`}>{t.nota}</span>
              <span className={`absolute inset-x-2 bottom-0 h-[3px] rounded-t-full ${aktif ? 'bg-selat' : 'bg-transparent'}`} aria-hidden />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
