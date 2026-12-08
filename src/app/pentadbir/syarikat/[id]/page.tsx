import Link from 'next/link';
import { notFound } from 'next/navigation';
import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import BorangProfil, { type BarisSyarikat } from '@/components/BorangProfil';
import { CiptaAkaun } from '@/components/BorangAkaun';
import { Avatar, KepalaHalaman, Notis, Pil, cls, masaMs } from '@/components/ui';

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
        <BorangProfil s={s} pentadbir />
        <aside className="space-y-4">
          <div className={cls.kad}>
            <h2 className={cls.h2}>Akaun {s.jenis === 'mnc' ? 'MNC' : 'syarikat'}</h2>
            <p className={`${cls.bantuan} mt-1 mb-3`}>{s.jenis === 'mnc' ? 'MNC boleh menerbitkan keperluan perolehan dan melihat pembekal yang sepadan.' : 'Syarikat boleh mengemas kini profil sendiri dan menyatakan minat terhadap keperluan MNC.'}</p>
            {akaun.map((a) => (
              <div key={a.id} className="mb-2 rounded-xl bg-[#f6f8fc] px-3 py-2 text-[13px] ring-1 ring-line">
                <span className="font-mono">{a.nama_pengguna}</span> {!a.aktif && <Pil nada="bahaya">tidak aktif</Pil>}
                <div className="text-[11px] text-ink-2">Log masuk terakhir: {masaMs(a.log_masuk_akhir)}</div>
              </div>
            ))}
            <CiptaAkaun syarikatId={s.id} cadangan={cadangan} />
            <p className={`${cls.bantuan} mt-2`}>Set semula kata laluan atau nyahaktifkan akaun di tab <Link className={cls.pautan} href="/pentadbir/?tab=akaun">Akaun pengguna</Link>.</p>
          </div>
          {s.jenis === 'mnc' && <Link href={`/keperluan/baru/?mnc=${encodeURIComponent(s.id)}`} className={`${cls.utama} w-full`}>Terbit keperluan bagi pihak MNC ini</Link>}
        </aside>
      </div>
    </main>
    </>
  );
}
