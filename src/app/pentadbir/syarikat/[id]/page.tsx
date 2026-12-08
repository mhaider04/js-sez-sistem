import Link from 'next/link';
import { notFound } from 'next/navigation';
import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import BorangProfil, { type BarisSyarikat } from '@/components/BorangProfil';
import { CiptaAkaun } from '@/components/BorangAkaun';
import { Notis, Pil, cls, masaMs } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function SyarikatPentadbir({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ disimpan?: string }> }) {
  await perlu('pentadbir');
  const { id } = await params;
  const { disimpan } = await searchParams;
  const [s] = await q<BarisSyarikat>('SELECT * FROM syarikat WHERE id = $1', [decodeURIComponent(id)]);
  if (!s) notFound();
  const akaun = await q<{ id: number; nama_pengguna: string; aktif: boolean; log_masuk_akhir: string | null }>(
    'SELECT id, nama_pengguna, aktif, log_masuk_akhir FROM akaun WHERE syarikat_id = $1 ORDER BY dicipta', [s.id]);
  const cadangan = s.nama.toLowerCase().replace(/\b(sdn|bhd|berhad|plt|enterprise|malaysia|m)\b/g, '').replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 30);

  return (
    <main className={cls.halaman}>
      <Link href="/pentadbir/" className={`${cls.pautan} text-[13px]`}>‹ Kembali ke senarai syarikat</Link>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <h1 className={cls.h1}>{s.nama}</h1>
        <Pil>{s.jenis === 'mnc' ? 'MNC' : 'Pembekal tempatan'}</Pil><Pil>{s.sumber}</Pil><Pil>{s.id}</Pil>
        {s.status === 'digantung' && <Pil nada="bahaya">Digantung</Pil>}
        {s.persetujuan && s.persetujuan !== 'Ya' && <Pil nada="bahaya" tajuk="Persetujuan soal selidik">persetujuan tidak direkod</Pil>}
      </div>
      {s.sumber === 'Master List' && (s.daerah || s.kumpulan) && <p className={`${cls.bantuan} mt-1`}>Master List: {[s.daerah && `Daerah ${s.daerah}`, s.kumpulan, s.iso && 'ISO 9001', s.eksport && 'Sedia eksport'].filter(Boolean).join(' · ')}</p>}
      {disimpan && <div className="mt-3"><Notis nada="ok">Profil telah disimpan.</Notis></div>}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px]">
        <BorangProfil s={s} pentadbir />
        <aside className="space-y-4">
          <div className={cls.kad}>
            <h2 className={cls.h2}>Akaun {s.jenis === 'mnc' ? 'MNC' : 'syarikat'}</h2>
            <p className={`${cls.bantuan} mt-1 mb-3`}>{s.jenis === 'mnc' ? 'MNC boleh menerbitkan keperluan perolehan dan melihat pembekal yang sepadan.' : 'Syarikat boleh mengemas kini profil sendiri dan menyatakan minat terhadap keperluan MNC.'}</p>
            {akaun.map((a) => (
              <div key={a.id} className="mb-2 rounded-md bg-[#f7f9fb] px-3 py-2 text-[13px]">
                <span className="font-mono">{a.nama_pengguna}</span> {!a.aktif && <Pil nada="bahaya">tidak aktif</Pil>}
                <div className="text-[11px] text-ink-2">Log masuk terakhir: {masaMs(a.log_masuk_akhir)}</div>
              </div>
            ))}
            <CiptaAkaun syarikatId={s.id} cadangan={cadangan} />
            <p className={`${cls.bantuan} mt-2`}>Set semula kata laluan atau nyahaktifkan akaun di tab <Link className={cls.pautan} href="/pentadbir/?tab=akaun">Akaun pengguna</Link>.</p>
          </div>
          {s.jenis === 'mnc' && <Link href={`/keperluan/baru/?mnc=${encodeURIComponent(s.id)}`} className={`${cls.butang} w-full`}>Terbit keperluan bagi pihak MNC ini</Link>}
        </aside>
      </div>
    </main>
  );
}
