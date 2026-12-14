import type { Metadata } from 'next';
import Link from 'next/link';
import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import { adaStoran } from '@/lib/storan';
import BorangProfil, { type BarisSyarikat } from '@/components/BorangProfil';
import PanelSijil, { type BarisSijil } from '@/components/PanelSijil';
import { Avatar, KepalaHalaman, Notis, cls } from '@/components/ui';

export const metadata: Metadata = { title: 'Profil · Portal Rantaian Johor' };
export const dynamic = 'force-dynamic';

export default async function Profil({ searchParams }: { searchParams: Promise<{ disimpan?: string; sijil?: string; ralat?: string }> }) {
  const sesi = await perlu('mnc', 'syarikat');
  const c = await searchParams;
  const [s] = await q<BarisSyarikat>('SELECT * FROM syarikat WHERE id = $1', [sesi.s]);
  if (!s) return <><KepalaHalaman tajuk="Profil syarikat" /><main className={cls.halaman}><Notis nada="bahaya">Syarikat tidak ditemui. <Link className={cls.pautan} href="/pilih/">Pilih semula peranan</Link>.</Notis></main></>;
  const pks = s.jenis === 'pembekal';
  const sijil = pks ? await q<BarisSijil>('SELECT * FROM sijil_pks WHERE syarikat_id = $1 ORDER BY kod, dicipta', [s.id]) : [];
  const kosong = pks && s.kategori.length === 0;

  return (
    <>
    <KepalaHalaman kecil={pks ? 'Paparan PKS · Profil' : 'Paparan MNC · Profil'} tajuk={<span className="flex items-center gap-3"><Avatar nama={s.nama} saiz={44} />{s.nama}</span>}
      keterangan={pks ? 'Keupayaan, pensijilan dan pengalaman syarikat anda. Maklumat ini digunakan untuk padanan potensi dengan posting MNC.' : 'Maklumat syarikat anda yang dipaparkan bersama posting keperluan.'}>
      {pks && <div className="mt-4 flex flex-wrap gap-2 text-[12px] font-semibold">
        <span className="rounded-full bg-white/12 px-3 py-1">{sijil.filter((x) => x.status === 'disahkan').length} sijil disahkan · {sijil.filter((x) => x.status === 'menunggu').length} menunggu pengesahan</span>
        <span className="rounded-full bg-white/12 px-3 py-1">{s.papar_kepada_mnc ? 'Profil dipaparkan kepada MNC' : 'Profil tidak dipaparkan kepada MNC'}</span>
      </div>}
    </KepalaHalaman>
    <main className={cls.halaman}>
      <div className="space-y-2 empty:hidden">
        {c.disimpan && <Notis nada="ok">Profil telah disimpan.</Notis>}
        {kosong && <Notis nada="amaran">Pilih sekurang-kurangnya satu kategori bekalan supaya syarikat anda boleh dipadankan dengan posting MNC.</Notis>}
        {s.status === 'digantung' && <Notis nada="bahaya">Syarikat ini sedang digantung oleh pentadbir dan tidak dipaparkan dalam padanan.</Notis>}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-5">
          {pks && <PanelSijil id={s.id} sijil={sijil} pentadbir={false} adaStoran={adaStoran()}
            mesej={c.ralat === 'saiz' ? 'Fail melebihi 5 MB. Sila muat naik fail yang lebih kecil.' : c.sijil ? 'Sijil direkodkan dan menunggu pengesahan pentadbir.' : undefined} />}
          <BorangProfil s={s} pentadbir={false} />
        </div>
        <aside className="space-y-4">
          <div className={`${cls.kad} lg:sticky lg:top-20`}>
            <h2 className={cls.h2}>{pks ? 'Peluang untuk anda' : 'Posting anda'}</h2>
            <p className={`${cls.bantuan} mt-1 mb-3`}>{pks ? 'Lihat posting MNC yang sepadan atau hampir sepadan dengan profil anda, dan apa yang masih kurang.' : 'Terbitkan posting keperluan dan lihat calon PKS beserta sebab padanan.'}</p>
            <Link href="/keperluan/" className={`${cls.utama} w-full`}>{pks ? 'Buka peluang' : 'Buka posting'}</Link>
          </div>
        </aside>
      </div>
    </main>
    </>
  );
}
