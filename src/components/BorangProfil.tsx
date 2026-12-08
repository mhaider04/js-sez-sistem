import { simpanProfil } from '@/app/tindakan';
import { ASPEK, JENIS_BAHAN, KAPASITI, KATEGORI, NEGERI, SAIZ, SIJIL, TIER } from '@/lib/rujukan';
import { TAHAP, cls } from './ui';

export type BarisSyarikat = {
  id: string; jenis: 'pembekal' | 'mnc'; nama: string; negeri: string | null; bandar: string | null; daerah: string | null; zon: string | null;
  sektor: string | null; kumpulan: string | null; sumber: string; kategori: string[]; jenis_bahan: string | null; sijil: string[];
  sijil_teks: string | null; produk: string | null; saiz: string | null; jualan: string | null; kapasiti: string | null; tahun: string | null;
  tier: string[]; kesediaan: Record<string, number> | null; skor_kesediaan: number | null; kelas_kesediaan: string | null;
  persetujuan: string | null; asal: string | null; zon_jssez: string[]; hubungan: Record<string, string | null>; papar_kepada_mnc: boolean;
  tahap_pengesahan: number; status: string; iso: boolean; eksport: boolean; dikemaskini: string | null; dikemaskini_oleh: string | null;
};

const SEKTOR = ['Pembuatan', 'Logistik', 'Tenaga', 'Ekonomi digital', 'Ekonomi hijau', 'Keselamatan makanan', 'Penjagaan kesihatan',
  'Perkhidmatan perniagaan', 'Perkhidmatan kewangan', 'Pelancongan', 'Pendidikan', 'Lain-lain'];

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
          <Medan label="Sektor">
            <input name="sektor" list="senarai-sektor" defaultValue={s.sektor ?? ''} className={cls.input} />
            <datalist id="senarai-sektor">{SEKTOR.map((x) => <option key={x} value={x} />)}</datalist>
          </Medan>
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
          <h2 className={cls.h2}>Keupayaan bekalan (FR-01)</h2>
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
            <Medan label="Kedudukan semasa dalam rantaian bekalan"><Kotak nama="tier" pilihan={TIER.map((t) => [t, t])} terpilih={s.tier} /></Medan>
            <Medan label="Sijil dipegang" lebar><Kotak nama="sijil" pilihan={Object.entries(SIJIL)} terpilih={s.sijil} /></Medan>
            <Medan label="Butiran sijil (badan pensijilan, tarikh luput)" lebar><input name="sijilTeks" defaultValue={s.sijil_teks ?? ''} className={cls.input} /></Medan>
          </div>
        </section>
        <section className={cls.kad}>
          <h2 className={cls.h2}>Penilaian kesediaan kendiri (FR-12)</h2>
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
        <p className={`${cls.bantuan} mt-1`}>Hanya dilihat oleh pentadbir BPENJ dan syarikat anda sendiri (PDPA 2010). Tidak dipaparkan kepada MNC atau syarikat lain.</p>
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
            <Medan label="Tahap pengesahan profil (FR-02)">
              <select name="tahap" defaultValue={String(s.tahap_pengesahan)} className={cls.input}>{TAHAP.map((t, i) => <option key={t} value={i}>{t}</option>)}</select>
            </Medan>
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
