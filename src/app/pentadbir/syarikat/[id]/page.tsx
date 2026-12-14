import Link from 'next/link';
import { notFound } from 'next/navigation';
import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import BorangProfil, { type BarisSyarikat } from '@/components/BorangProfil';
import PanelSijil, { type BarisSijil } from '@/components/PanelSijil';
import { adaStoran } from '@/lib/storan';
import { Avatar, KepalaHalaman, Notis, cls } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function SyarikatPentadbir({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ disimpan?: string; sijil?: string; ralat?: string }> }) {
  await perlu('pentadbir');
  const { id } = await params;
  const { disimpan, sijil: sijilBaru, ralat } = await searchParams;
  const [s] = await q<BarisSyarikat>('SELECT * FROM syarikat WHERE id = $1', [decodeURIComponent(id)]);
  if (!s) notFound();
  const sijil = s.jenis === 'pembekal' ? await q<BarisSijil>('SELECT * FROM sijil_pks WHERE syarikat_id = $1 ORDER BY kod, dicipta', [s.id]) : [];

  return (
    <>
    <KepalaHalaman kembali={{ href: '/pentadbir/', label: 'Kembali ke senarai syarikat' }} kecil={`${s.jenis === 'mnc' ? 'MNC' : 'Pembekal tempatan'} · ${s.id}`}
      tajuk={<span className="flex items-center gap-3"><Avatar nama={s.nama} saiz={44} />{s.nama}</span>}
      keterangan={s.sumber === 'Master List' && (s.daerah || s.kumpulan) ? `Master List: ${[s.daerah && `Daerah ${s.daerah}`, s.kumpulan, s.iso && 'ISO 9001', s.eksport && 'Sedia eksport'].filter(Boolean).join(' · ')}` : undefined}>
      <div className="mt-4 flex flex-wrap gap-2 text-[12px] font-semibold">
        <span className="rounded-full bg-white/12 px-3 py-1">Sumber: {s.sumber}</span>
        {s.status === 'digantung' && <span className="rounded-full bg-[#ff7a6b]/25 px-3 py-1">Digantung</span>}
        {s.persetujuan && s.persetujuan !== 'Ya' && <span className="rounded-full bg-[#ffb020]/25 px-3 py-1" title="Persetujuan soal selidik">Persetujuan tidak direkod</span>}
      </div>
    </KepalaHalaman>
    <main className={cls.halaman}>
      {disimpan && <div className="mb-4"><Notis nada="ok">Profil telah disimpan.</Notis></div>}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-5">
          {s.jenis === 'pembekal' && <PanelSijil id={s.id} sijil={sijil} pentadbir adaStoran={adaStoran()}
            mesej={ralat === 'saiz' ? 'Fail melebihi 5 MB.' : sijilBaru ? 'Sijil direkodkan (status: menunggu pengesahan).' : undefined} />}
          <BorangProfil s={s} pentadbir />
        </div>
        <aside className="space-y-4">
          {s.jenis === 'mnc' && <Link href={`/keperluan/baru/?mnc=${encodeURIComponent(s.id)}`} className={`${cls.utama} w-full`}>Terbit posting bagi pihak MNC ini</Link>}
        </aside>
      </div>
    </main>
    </>
  );
}
