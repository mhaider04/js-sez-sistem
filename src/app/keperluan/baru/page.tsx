import Link from 'next/link';
import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import { terbitKeperluan } from '@/app/tindakan';
import { JENIS_BAHAN, KATEGORI, SIJIL } from '@/lib/rujukan';
import { cls } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function KeperluanBaru({ searchParams }: { searchParams: Promise<{ mnc?: string }> }) {
  const sesi = await perlu('mnc', 'pentadbir');
  const { mnc } = await searchParams;
  const mncList = sesi.p === 'pentadbir' ? await q<{ id: string; nama: string }>(`SELECT id, nama FROM syarikat WHERE jenis = 'mnc' ORDER BY nama`) : [];
  const [saya] = sesi.p === 'mnc' ? await q<{ nama: string }>('SELECT nama FROM syarikat WHERE id = $1', [sesi.s]) : [];
  const Kotak = ({ nama, pilihan }: { nama: string; pilihan: [string, string][] }) => (
    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1.5">{pilihan.map(([k, l]) => <label key={k} className="flex items-center gap-1.5 text-[13px]"><input type="checkbox" name={nama} value={k} className="size-4 accent-[#0e2a47]" />{l}</label>)}</div>
  );

  return (
    <main className={`${cls.halaman} max-w-3xl`}>
      <Link href="/keperluan/" className={`${cls.pautan} text-[13px]`}>‹ Kembali ke Keperluan MNC</Link>
      <h1 className={`${cls.h1} mt-2`}>Terbit keperluan perolehan</h1>
      <p className={cls.bantuan}>Keperluan ini akan kelihatan kepada semua pengguna berdaftar. Sistem terus menyenaraikan pembekal tempatan yang sepadan.</p>
      <form action={terbitKeperluan} className={`${cls.kad} mt-4 space-y-4`}>
        {sesi.p === 'pentadbir' ? (
          <div><label className={cls.label} htmlFor="syarikatId">MNC</label>
            <select id="syarikatId" name="syarikatId" required defaultValue={mnc ?? ''} className={`${cls.input} mt-1`}><option value="" disabled>Pilih MNC…</option>{mncList.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}</select></div>
        ) : <p className="text-[14px]">Diterbitkan oleh: <b>{saya?.nama}</b></p>}
        <div><label className={cls.label} htmlFor="tajuk">Tajuk keperluan</label><input id="tajuk" name="tajuk" required maxLength={200} placeholder="cth. Komponen logam tekan untuk pemasangan elektronik" className={`${cls.input} mt-1`} /></div>
        <div><span className={cls.label}>Kategori bekalan (sekurang-kurangnya satu)</span><Kotak nama="kategori" pilihan={Object.entries(KATEGORI)} /></div>
        <div><span className={cls.label}>Jenis bahan (jika bahan mentah; kosongkan untuk semua)</span><Kotak nama="jenisBahan" pilihan={JENIS_BAHAN.map((b) => [b, b])} /></div>
        <div><span className={cls.label}>Sijil / piawaian wajib</span><Kotak nama="sijil" pilihan={Object.entries(SIJIL)} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={cls.label} htmlFor="kuantiti">Kuantiti / kapasiti diperlukan</label><input id="kuantiti" name="kuantiti" maxLength={200} placeholder="cth. 50,000 unit sebulan" className={`${cls.input} mt-1`} /></div>
          <div><label className={cls.label} htmlFor="tarikhTutup">Tarikh tutup</label><input id="tarikhTutup" name="tarikhTutup" type="date" className={`${cls.input} mt-1`} /></div>
        </div>
        <div><label className={cls.label} htmlFor="keterangan">Spesifikasi dan keterangan</label><textarea id="keterangan" name="keterangan" rows={5} maxLength={3000} placeholder="Spesifikasi teknikal, syarat penghantaran, model penyertaan (Tier 1 / Tier 2/3), dan lain-lain" className={`${cls.input} mt-1`} /></div>
        <p className={cls.bantuan}>Jangan masukkan harga sasaran atau maklumat sulit; keperluan ini dilihat oleh semua pengguna berdaftar.</p>
        <button className={cls.utama}>Terbitkan keperluan</button>
      </form>
    </main>
  );
}
