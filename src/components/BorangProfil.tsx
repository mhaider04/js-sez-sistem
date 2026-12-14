import { simpanProfil } from '@/app/tindakan';
import { ASPEK, JENIS_BAHAN, KAPASITI, KATEGORI, NEGERI, SAIZ, TIER } from '@/lib/rujukan';
import { DAERAH_JOHOR, KUMPULAN_INDUSTRI, SEKTOR_JSSEZ, ZON_L1 } from '@/lib/master';
import { cls } from './ui';

export type BarisSyarikat = {
  id: string; jenis: 'pembekal' | 'mnc'; nama: string; negeri: string | null; bandar: string | null; daerah: string | null; zon: string | null;
  sektor: string | null; kumpulan: string | null; sumber: string; kategori: string[]; jenis_bahan: string | null; sijil: string[];
  sijil_teks: string | null; produk: string | null; saiz: string | null; jualan: string | null; kapasiti: string | null; tahun: string | null;
  tier: string[]; kesediaan: Record<string, number> | null; skor_kesediaan: number | null; kelas_kesediaan: string | null;
  persetujuan: string | null; asal: string | null; zon_jssez: string[]; hubungan: Record<string, string | null>; papar_kepada_mnc: boolean;
  tahap_pengesahan: number; status: string; iso: boolean; eksport: boolean; dikemaskini: string | null; dikemaskini_oleh: string | null;
  lingkaran: string | null; proses: string[]; mesin: string | null; tenaga_kerja: string | null; pengalaman_membekal: string | null; eksport_status: string | null;
};


function Medan({ label, children, lebar }: { label: string; children: React.ReactNode; lebar?: boolean }) {
  return <div className={lebar ? 'sm:col-span-2' : ''}><div className={`${cls.label} mb-1`}>{label}</div>{children}</div>;
}
function Kotak({ nama, nilai, pilihan, terpilih }: { nama: string; nilai?: string; pilihan: [string, string][]; terpilih: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {pilihan.map(([k, l]) => (
        <label key={k} className="cursor-pointer">
          <input type="checkbox" name={nama} value={nilai ?? k} defaultChecked={terpilih.includes(k)} className="peer sr-only" />
          <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink transition peer-checked:border-biru peer-checked:bg-biru peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-biru/20 hover:border-[#c7d6ea]">{l}</span>
        </label>
      ))}
    </div>
  );
}

export default function BorangProfil({ s, pentadbir }: { s: BarisSyarikat; pentadbir: boolean }) {
  const h = s.hubungan ?? {};
  const pembekal = s.jenis === 'pembekal';
  return (
    <form action={simpanProfil} className="space-y-5">
      <input type="hidden" name="id" value={s.id} />
      <section className={cls.kad}>
        <h2 className={cls.h2}>Maklumat syarikat</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Medan label="Nama syarikat" lebar><input name="nama" defaultValue={s.nama} required className={cls.input} /></Medan>
          <Medan label="Negeri">
            <select name="negeri" defaultValue={s.negeri ?? ''} className={cls.input}><option value="">Tidak dinyatakan</option>{NEGERI.map((n) => <option key={n}>{n}</option>)}</select>
          </Medan>
          <Medan label="Bandar / kawasan"><input name="bandar" defaultValue={s.bandar ?? ''} className={cls.input} /></Medan>
          <Medan label="Sektor JS-SEZ">
            <select name="sektor" defaultValue={SEKTOR_JSSEZ.includes(s.sektor ?? '') ? s.sektor! : ''} className={cls.input}><option value="">Tidak dinyatakan</option>{SEKTOR_JSSEZ.map((x) => <option key={x}>{x}</option>)}</select>
          </Medan>
          {pembekal && <>
            <Medan label="Kumpulan industri">
              <select name="kumpulan" defaultValue={s.kumpulan ?? ''} className={cls.input}><option value="">Tidak dinyatakan</option>{KUMPULAN_INDUSTRI.map(([k]) => <option key={k}>{k}</option>)}</select>
            </Medan>
            <Medan label="Lokasi operasi di Johor (jika negeri Johor)">
              <select name="lokasi" defaultValue={s.lingkaran === 'L1' && s.zon ? `L1:${s.zon}` : s.lingkaran === 'L2' && s.daerah ? `L2:${s.daerah}` : ''} className={cls.input}>
                <option value="">Tidak dinyatakan</option>
                <optgroup label="L1: dalam zon utama JS-SEZ">{ZON_L1.map((z) => <option key={z.key} value={`L1:${z.key}`}>{z.label}</option>)}</optgroup>
                <optgroup label="L2: Johor, luar zon utama">{DAERAH_JOHOR.map((d) => <option key={d} value={`L2:${d}`}>Luar zon utama: {d}</option>)}</optgroup>
              </select>
            </Medan>
          </>}
          {!pembekal && <>
            <Medan label="Negara asal"><input name="asal" defaultValue={s.asal ?? ''} className={cls.input} /></Medan>
            <Medan label="Zon JS-SEZ (pisahkan dengan koma)" lebar><input name="zon" defaultValue={s.zon_jssez.join(', ')} className={cls.input} /></Medan>
          </>}
          <Medan label={pembekal ? 'Produk / perkhidmatan' : 'Tentang syarikat dan operasi di Johor'} lebar>
            <textarea name="produk" defaultValue={s.produk ?? ''} rows={3} className={cls.input} />
          </Medan>
        </div>
      </section>

      {pembekal && <>
        <section className={cls.kad}>
          <h2 className={cls.h2}>Keupayaan bekalan</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <Medan label="Kategori bekalan" lebar><Kotak nama="kategori" pilihan={Object.entries(KATEGORI)} terpilih={s.kategori} /></Medan>
            <Medan label="Jenis bahan (jika membekal bahan mentah)">
              <select name="jenisBahan" defaultValue={s.jenis_bahan ?? ''} className={cls.input}><option value="">Tidak berkaitan</option>{JENIS_BAHAN.map((b) => <option key={b}>{b}</option>)}</select>
            </Medan>
            <Medan label="Saiz syarikat">
              <select name="saiz" defaultValue={s.saiz ?? ''} className={cls.input}><option value="">Tidak dinyatakan</option>{SAIZ.map((b) => <option key={b}>{b}</option>)}</select>
            </Medan>
            <Medan label="Jualan tahunan"><input name="jualan" defaultValue={s.jualan ?? ''} placeholder="cth. RM3 juta – RM20 juta" className={cls.input} /></Medan>
            <Medan label="Kapasiti pengeluaran yang digunakan">
              <select name="kapasiti" defaultValue={s.kapasiti ?? ''} className={cls.input}><option value="">Tidak dinyatakan</option>{KAPASITI.map((b) => <option key={b}>{b}</option>)}</select>
            </Medan>
            <Medan label="Tempoh beroperasi"><input name="tahun" defaultValue={s.tahun ?? ''} placeholder="cth. Lebih 10 tahun" className={cls.input} /></Medan>
            <Medan label="Proses / keupayaan teknikal (pisahkan dengan koma)" lebar><input name="proses" defaultValue={s.proses.join(', ')} placeholder="cth. CNC machining, stamping, injection moulding" className={cls.input} /></Medan>
            <Medan label="Mesin dan peralatan utama"><textarea name="mesin" defaultValue={s.mesin ?? ''} rows={2} className={cls.input} /></Medan>
            <Medan label="Tenaga kerja"><input name="tenagaKerja" defaultValue={s.tenaga_kerja ?? ''} placeholder="cth. 120 pekerja, 15 jurutera" className={cls.input} /></Medan>
            <Medan label="Kedudukan semasa dalam rantaian bekalan"><Kotak nama="tier" pilihan={TIER.map((t) => [t, t])} terpilih={s.tier} /></Medan>
            <Medan label="Pernah mengeksport?">
              <select name="eksport" defaultValue={s.eksport_status ?? ''} className={cls.input}><option value="">Tidak dinyatakan</option><option>Ya</option><option>Tidak</option></select>
            </Medan>
            <Medan label="Pengalaman membekal (pelanggan, projek)" lebar><textarea name="pengalaman" defaultValue={s.pengalaman_membekal ?? ''} rows={2} className={cls.input} /></Medan>
            {s.sijil_teks && <Medan label="Catatan sijil daripada soal selidik" lebar><p className="text-[13px] text-ink-2">{s.sijil_teks}</p></Medan>}
          </div>
        </section>
        <section className={cls.kad}>
          <h2 className={cls.h2}>Penilaian kesediaan kendiri</h2>
          <p className={`${cls.bantuan} mt-1`}>Empat aspek, 0–2 mata setiap satu. Jumlah 6 ke atas: Sedia; 4–5: Hampir Sedia; 2–3: Sedang Membangun.</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {ASPEK.map((a) => (
              <Medan key={a.k} label={a.l}>
                <select name={`kes_${a.k}`} defaultValue={String(s.kesediaan?.[a.k] ?? 0)} className={cls.input}>
                  {a.pilihan.map((p, i) => <option key={p} value={i}>{i} · {p}</option>)}
                </select>
              </Medan>
            ))}
          </div>
        </section>
      </>}

      <section className={cls.kad}>
        <h2 className={cls.h2}>Pegawai untuk dihubungi</h2>
        <p className={`${cls.bantuan} mt-1`}>Hanya dilihat oleh pentadbir dan syarikat anda sendiri (PDPA 2010). Tidak dipaparkan kepada MNC atau syarikat lain.</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Medan label="Nama"><input name="hubNama" defaultValue={h.nama ?? ''} autoComplete="name" className={cls.input} /></Medan>
          <Medan label="Jawatan"><input name="hubJawatan" defaultValue={h.jawatan ?? ''} className={cls.input} /></Medan>
          <Medan label="Emel"><input name="hubEmel" type="email" defaultValue={h.emel ?? ''} autoComplete="email" className={cls.input} /></Medan>
          <Medan label="Telefon"><input name="hubTelefon" type="tel" defaultValue={h.telefon ?? ''} autoComplete="tel" className={cls.input} /></Medan>
        </div>
        {pembekal && (
          <label className="mt-4 flex items-start gap-2 text-[13px]">
            <input type="checkbox" name="papar" defaultChecked={s.papar_kepada_mnc} className="mt-0.5 size-4 accent-biru" />
            <span>Saya bersetuju profil keupayaan syarikat (tanpa maklumat pegawai) dipaparkan kepada MNC yang berdaftar apabila sepadan dengan keperluan mereka.</span>
          </label>
        )}
      </section>

      {pentadbir && (
        <section className="rounded-xl border border-dashed border-[#b9c2d3] bg-[#fbfcfe] p-5">
          <h2 className={cls.h2}>Tindakan pentadbir</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">

            <Medan label="Status syarikat">
              <select name="status" defaultValue={s.status} className={cls.input}><option value="aktif">Aktif</option><option value="digantung">Digantung</option></select>
            </Medan>
          </div>
        </section>
      )}

      <div className="flex items-center gap-3">
        <button className={cls.utama}>Simpan profil</button>
        <span className={cls.bantuan}>Dikemas kini: {s.dikemaskini ? `${new Date(s.dikemaskini).toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' })} oleh ${s.dikemaskini_oleh}` : 'belum pernah'}</span>
      </div>
    </form>
  );
}
