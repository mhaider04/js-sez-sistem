import type { Metadata } from 'next';
import Link from 'next/link';
import { perlu } from '@/lib/akses';
import { adaPangkalanData, q } from '@/lib/db';
import BorangProfil, { type BarisSyarikat } from '@/components/BorangProfil';
import { TukarKataLaluan } from '@/components/BorangAkaun';
import { Avatar, KepalaHalaman, Notis, TAHAP, cls } from '@/components/ui';

export const metadata: Metadata = { title: 'Profil Syarikat · Sistem Rantaian Bekalan JS-SEZ' };
export const dynamic = 'force-dynamic';

export default async function Profil({ searchParams }: { searchParams: Promise<{ disimpan?: string }> }) {
  const sesi = await perlu('mnc', 'syarikat', 'pentadbir');
  if (sesi.p === 'pentadbir' || !sesi.s || !adaPangkalanData()) {
    return (
      <><KepalaHalaman tajuk="Profil syarikat" /><main className={cls.halaman}>
        <div><Notis>Halaman ini untuk akaun MNC dan syarikat. Pentadbir mengurus profil melalui <Link className={cls.pautan} href="/pentadbir/">Pendaftaran Syarikat</Link>.</Notis></div>
      </main></>
    );
  }
  const { disimpan } = await searchParams;
  const [s] = await q<BarisSyarikat>('SELECT * FROM syarikat WHERE id = $1', [sesi.s]);
  if (!s) return <><KepalaHalaman tajuk="Profil syarikat" /><main className={cls.halaman}><Notis nada="bahaya">Syarikat untuk akaun ini tidak ditemui. Hubungi pentadbir BPENJ.</Notis></main></>;
  const kosong = s.jenis === 'pembekal' && s.kategori.length === 0;

  return (
    <>
    <KepalaHalaman kecil={`Profil ${s.jenis === 'mnc' ? 'MNC' : 'pembekal tempatan'}`} tajuk={<span className="flex items-center gap-3"><Avatar nama={s.nama} saiz={44} />{s.nama}</span>}
      keterangan={<span className="flex flex-wrap gap-x-4 gap-y-1"><span>Kemas kini profil syarikat anda. Maklumat ini digunakan untuk padanan dengan keperluan MNC di JS-SEZ.</span></span>}>
      <div className="mt-4 flex flex-wrap gap-2 text-[12px] font-semibold">
        <span className="rounded-full bg-white/12 px-3 py-1">{TAHAP[s.tahap_pengesahan]}</span>
        {s.kelas_kesediaan && <span className="rounded-full bg-white/12 px-3 py-1">Kesediaan: {s.kelas_kesediaan} ({s.skor_kesediaan}/8)</span>}
        {s.jenis === 'pembekal' && <span className="rounded-full bg-white/12 px-3 py-1">{s.papar_kepada_mnc ? 'Profil dipaparkan kepada MNC' : 'Profil tidak dipaparkan kepada MNC'}</span>}
      </div>
    </KepalaHalaman>
    <main className={cls.halaman}>
      <div className="space-y-2 empty:hidden">
        {disimpan && <Notis nada="ok">Profil telah disimpan.</Notis>}
        {kosong && <Notis nada="amaran">Pilih sekurang-kurangnya satu kategori bekalan supaya syarikat anda boleh dipadankan dengan keperluan MNC.</Notis>}
        {s.status === 'digantung' && <Notis nada="bahaya">Syarikat ini sedang digantung oleh pentadbir dan tidak dipaparkan dalam padanan.</Notis>}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_320px]">
        <BorangProfil s={s} pentadbir={false} />
        <aside className="space-y-4">
          <div className={cls.kad}>
            <h2 className={cls.h2}>{s.jenis === 'mnc' ? 'Keperluan anda' : 'Peluang untuk anda'}</h2>
            <p className={`${cls.bantuan} mt-1 mb-3`}>{s.jenis === 'mnc' ? 'Terbitkan keperluan perolehan dan lihat pembekal tempatan yang sepadan.' : 'Lihat keperluan MNC yang sepadan dengan profil anda dan nyatakan minat.'}</p>
            <Link href={s.jenis === 'mnc' ? '/keperluan/?milik=saya' : '/keperluan/?sepadan=1'} className={`${cls.utama} w-full`}>Buka Keperluan MNC</Link>
          </div>
          <div className={cls.kad}>
            <h2 className={`${cls.h2} mb-3`}>Tukar kata laluan</h2>
            <TukarKataLaluan />
          </div>
        </aside>
      </div>
    </main>
    </>
  );
}
