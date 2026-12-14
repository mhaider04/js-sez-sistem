import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import { terbitKeperluan } from '@/app/tindakan';
import { LOKASI, PEMBERAT } from '@/lib/enjin';
import { KUMPULAN_INDUSTRI, SEKTOR_JSSEZ } from '@/lib/master';
import { JENIS_BAHAN, KATEGORI, SIJIL } from '@/lib/rujukan';
import { KepalaHalaman, cls } from '@/components/ui';

export const dynamic = 'force-dynamic';

const SIJIL_UTAMA = ['ISO9001', 'ISO14001', 'ISO13485', 'IATF', 'HALAL', 'ISO45001', 'ISO27001', 'HACCP'];

function Kotak({ nama, pilihan }: { nama: string; pilihan: [string, string][] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">{pilihan.map(([k, l]) => (
      <label key={k} className="cursor-pointer"><input type="checkbox" name={nama} value={k} className="peer sr-only" />
        <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink transition peer-checked:border-biru peer-checked:bg-biru peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-biru/20 hover:border-[#c7d6ea]">{l}</span></label>
    ))}</div>
  );
}
function Togol({ nama, label, mata }: { nama: string; label: string; mata: number }) {
  return (
    <label className="flex items-start gap-2.5 rounded-xl bg-[#f6f8fc] p-3 text-[13px] ring-1 ring-line">
      <input type="checkbox" name={nama} className="mt-0.5 size-4" /><span><b>{label}</b> <span className="text-ink-2">({mata} mata)</span></span>
    </label>
  );
}

export default async function KeperluanBaru({ searchParams }: { searchParams: Promise<{ mnc?: string }> }) {
  const sesi = await perlu('mnc', 'pentadbir');
  const { mnc } = await searchParams;
  const mncList = sesi.p === 'pentadbir' ? await q<{ id: string; nama: string }>(`SELECT id, nama FROM syarikat WHERE jenis = 'mnc' ORDER BY nama`) : [];
  const [saya] = sesi.p === 'mnc' ? await q<{ nama: string }>('SELECT nama FROM syarikat WHERE id = $1', [sesi.s]) : [];
  const sijil = [...SIJIL_UTAMA, ...Object.keys(SIJIL).filter((k) => !SIJIL_UTAMA.includes(k))].map((k) => [k, SIJIL[k]] as [string, string]);

  return (
    <>
    <KepalaHalaman kembali={{ href: '/keperluan/', label: 'Kembali ke posting' }} kecil="Paparan MNC" tajuk="Terbit posting keperluan"
      keterangan="Sistem terus menyenaraikan calon PKS: PKS mesti berkongsi kategori bekalan dan memegang semua sijil wajib yang disahkan. Keperluan diutamakan menentukan susunan skor." />
    <main className={cls.halaman}>
      <form action={terbitKeperluan} className="max-w-3xl space-y-5">
        <section className={`${cls.kad} space-y-5`}>
          <h2 className={cls.h2}>Apa yang diperlukan</h2>
          {sesi.p === 'pentadbir' ? (
            <div><label className={cls.label} htmlFor="syarikatId">MNC</label>
              <select id="syarikatId" name="syarikatId" required defaultValue={mnc ?? ''} className={`${cls.input} mt-1`}><option value="" disabled>Pilih MNC…</option>{mncList.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}</select></div>
          ) : <p className="text-[14px]">Diterbitkan oleh: <b>{saya?.nama}</b></p>}
          <div><label className={cls.label} htmlFor="tajuk">Tajuk posting</label><input id="tajuk" name="tajuk" required maxLength={200} placeholder="cth. Komponen logam tekan untuk pemasangan elektronik" className={`${cls.input} mt-1`} /></div>
          <div><label className={cls.label} htmlFor="produk">Produk / perkhidmatan diperlukan</label><input id="produk" name="produk" maxLength={500} placeholder="cth. Bracket keluli tahan karat, toleransi ±0.05 mm" className={`${cls.input} mt-1`} /></div>
          <div><span className={cls.label}>Kategori bekalan (sekurang-kurangnya satu)</span><Kotak nama="kategori" pilihan={Object.entries(KATEGORI)} /></div>
          <div><span className={cls.label}>Jenis bahan (jika bahan mentah)</span><Kotak nama="jenisBahan" pilihan={JENIS_BAHAN.map((b) => [b, b])} /></div>
        </section>

        <section className={`${cls.kad} space-y-2`}>
          <h2 className={cls.h2}>Pensijilan wajib</h2>
          <p className={cls.bantuan}>PKS tanpa sijil ini (yang disahkan pentadbir) tidak masuk senarai calon, tetapi masih melihat posting ini sebagai “hampir sepadan” berserta jurangnya.</p>
          <Kotak nama="sijil" pilihan={sijil} />
        </section>

        <section className={`${cls.kad} space-y-5`}>
          <div><h2 className={cls.h2}>Keperluan diutamakan</h2>
            <p className={`${cls.bantuan} mt-1`}>Hanya kriteria yang dipilih digunakan dalam skor. Jika data PKS tiada, kriteria itu ditanda “belum digunakan dalam skor”, bukan dikira sifar.</p></div>
          <div><label className={cls.label} htmlFor="proses">Proses / keupayaan (pisahkan dengan koma) <span className="font-normal text-ink-2">({PEMBERAT.proses} mata)</span></label>
            <input id="proses" name="proses" maxLength={600} placeholder="cth. CNC machining, stamping, powder coating" className={`${cls.input} mt-1`} />
            <p className={`${cls.bantuan} mt-1`}>Dipadankan dengan proses dan produk dalam profil PKS.</p></div>
          <div><span className={cls.label}>Kumpulan industri <span className="font-normal text-ink-2">({PEMBERAT.kumpulan} mata)</span></span><Kotak nama="kumpulan" pilihan={KUMPULAN_INDUSTRI.map(([k]) => [k, k])} /></div>
          <div><span className={cls.label}>Sektor JS-SEZ <span className="font-normal text-ink-2">({PEMBERAT.sektor} mata)</span></span><Kotak nama="sektor" pilihan={SEKTOR_JSSEZ.map((k) => [k, k])} /></div>
          <div><span className={cls.label}>Lokasi pembekal <span className="font-normal text-ink-2">({PEMBERAT.lokasi} mata)</span></span><Kotak nama="lokasi" pilihan={Object.entries(LOKASI)} /></div>
          <div className="grid gap-2 sm:grid-cols-3">
            <Togol nama="kapasitiPerlu" label="Ada ruang kapasiti" mata={PEMBERAT.kapasiti} />
            <Togol nama="pengalamanMnc" label="Pengalaman membekal MNC" mata={PEMBERAT.pengalaman} />
            <Togol nama="eksportPerlu" label="Pengalaman eksport" mata={PEMBERAT.eksport} />
          </div>
        </section>

        <section className={`${cls.kad} space-y-4`}>
          <h2 className={cls.h2}>Skala dan tempoh</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={cls.label} htmlFor="kuantiti">Kuantiti / skala</label><input id="kuantiti" name="kuantiti" maxLength={200} placeholder="cth. 50,000 unit sebulan" className={`${cls.input} mt-1`} /></div>
            <div><label className={cls.label} htmlFor="lokasiPenghantaran">Lokasi penghantaran</label><input id="lokasiPenghantaran" name="lokasiPenghantaran" maxLength={200} placeholder="cth. Kilang di Senai" className={`${cls.input} mt-1`} /></div>
            <div><label className={cls.label} htmlFor="tarikhTutup">Tarikh tutup</label><input id="tarikhTutup" name="tarikhTutup" type="date" className={`${cls.input} mt-1`} /></div>
          </div>
          <div><label className={cls.label} htmlFor="keterangan">Spesifikasi dan keterangan</label><textarea id="keterangan" name="keterangan" rows={4} maxLength={3000} placeholder="Spesifikasi teknikal, syarat penghantaran, model penyertaan (Tier 1 / Tier 2/3)" className={`${cls.input} mt-1`} /></div>
          <p className={cls.bantuan}>Jangan masukkan harga sasaran atau maklumat sulit; posting dilihat oleh PKS dalam platform.</p>
          <button className={cls.utama}>Terbitkan posting</button>
        </section>
      </form>
    </main>
    </>
  );
}
