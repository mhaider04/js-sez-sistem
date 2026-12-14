'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TAB = [
  { href: '/padanan/profil/', label: 'Profil syarikat', nota: 'PKS & MNC' },
  { href: '/padanan/tender/', label: 'Paparan MNC', nota: 'buka tender' },
  { href: '/padanan/pks/', label: 'Paparan PKS', nota: 'lihat peluang' },
  { href: '/padanan/analisis/', label: 'Analisis padanan', nota: 'data soal selidik' },
];

export default function TabPadanan() {
  const laluan = usePathname() ?? '';
  return (
    <div className="sticky top-12 z-20 border-b border-line bg-white">
      <div className="mx-auto flex h-11 max-w-[1880px] items-stretch gap-1 overflow-x-auto px-4 sm:px-6" role="tablist">
        {TAB.map((t) => {
          const aktif = laluan.startsWith(t.href.replace(/\/$/, ''));
          return (
            <Link
              key={t.href}
              href={t.href}
              role="tab"
              aria-selected={aktif}
              className={`flex items-center gap-1.5 border-b-[3px] px-3 text-[13.5px] whitespace-nowrap transition ${aktif ? 'border-[#257de0] font-semibold text-navy' : 'border-transparent text-ink-2 hover:text-ink'}`}
            >
              {t.label}
              <span className="hidden text-[11.5px] font-normal text-ink-2 lg:inline">· {t.nota}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
