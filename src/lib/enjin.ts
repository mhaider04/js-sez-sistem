// Enjin padanan posting MNC ↔ PKS (berasaskan peraturan, tiada AI). CLAUDE.md bahagian 5.
// 1. Kaitan: PKS mesti berkongsi sekurang-kurangnya satu kategori bekalan dengan posting.
// 2. Tapisan wajib: setiap sijil wajib mesti DISAHKAN oleh pentadbir dan belum luput.
//    Gagal → bukan calon, tetapi PKS nampak posting sebagai "hampir sepadan" berserta jurangnya.
// 3. Skor keperluan diutamakan: hanya kriteria yang diminta posting; setiap mata ada sebab.
//    Data PKS yang tiada → "belum digunakan dalam skor" dan pemberatnya dikeluarkan daripada penyebut.
import { KATEGORI, SIJIL, label } from './rujukan';

export type SijilPks = { kod: string; status: 'menunggu' | 'disahkan' | 'ditolak'; tarikh_luput: string | null };

export type PksEnjin = {
  id: string; nama: string; negeri: string | null; lingkaran: string | null; sektor: string | null; kumpulan: string | null;
  kategori: string[]; proses: string[]; produk: string | null; kapasiti: string | null; tier: string[]; eksport_status: string | null;
  sijil: SijilPks[];
};

export type PostingEnjin = {
  kategori: string[]; sijil_wajib: string[]; kumpulan_industri: string[]; sektor: string[]; proses: string[];
  kapasiti_perlu: boolean; pengalaman_mnc: boolean; lokasi: string[]; eksport_perlu: boolean;
};

export type Sebab = { tanda: 'ya' | 'tidak' | 'belum' | 'menunggu'; teks: string; mata?: string };
export type Hasil = {
  kelas: 'calon' | 'hampir';
  kategori: string[];
  wajib: Sebab[];
  kurang: string[]; // sijil wajib yang belum disahkan / tiada
  skor: number | null; // 0–100 daripada kriteria yang boleh dinilai; null jika tiada
  diutamakan: Sebab[];
  belumDigunakan: string[];
};

export const PEMBERAT = { proses: 30, kumpulan: 15, sektor: 10, lokasi: 15, kapasiti: 10, pengalaman: 10, eksport: 10 } as const;
export const LOKASI: Record<string, string> = { L1: 'Johor, dalam zon utama JS-SEZ (L1)', L2: 'Johor, luar zon utama (L2)' };
const TIER_MNC = ['Tier 1', 'Tier 2', 'Tier 3'];

const hariIni = () => new Date().toISOString().slice(0, 10);
export const sijilSah = (s: SijilPks) => s.status === 'disahkan' && (!s.tarikh_luput || String(s.tarikh_luput).slice(0, 10) >= hariIni());

export function padankanPosting(p: PksEnjin, k: PostingEnjin): Hasil | null {
  const kategori = p.kategori.filter((c) => k.kategori.includes(c));
  if (!kategori.length) return null;

  // Tapisan wajib
  const wajib: Sebab[] = [], kurang: string[] = [];
  for (const kod of k.sijil_wajib) {
    const rek = p.sijil.filter((s) => s.kod === kod);
    const n = label(SIJIL, kod);
    if (rek.some(sijilSah)) wajib.push({ tanda: 'ya', teks: `${n} (disahkan)` });
    else {
      kurang.push(kod);
      if (rek.some((s) => s.status === 'menunggu')) wajib.push({ tanda: 'menunggu', teks: `${n}: menunggu pengesahan pentadbir` });
      else if (rek.some((s) => s.status === 'disahkan')) wajib.push({ tanda: 'tidak', teks: `${n}: sijil telah luput` });
      else wajib.push({ tanda: 'tidak', teks: `${n}: tiada sijil disahkan` });
    }
  }

  // Skor diutamakan
  const diutamakan: Sebab[] = [], belum: string[] = [];
  let dapat = 0, boleh = 0;
  const nilai = (w: number, nisbah: number, s: Sebab) => { boleh += w; dapat += w * nisbah; diutamakan.push({ ...s, mata: `${Math.round(w * nisbah)}/${w}` }); };

  if (k.proses.length) {
    const teks = [...p.proses, p.produk ?? ''].join(' ').toLowerCase();
    if (!teks.trim()) belum.push('Proses / produk');
    else for (const pr of k.proses) {
      const ada = teks.includes(pr.toLowerCase());
      nilai(PEMBERAT.proses / k.proses.length, ada ? 1 : 0, { tanda: ada ? 'ya' : 'tidak', teks: pr });
    }
  }
  if (k.kumpulan_industri.length) {
    if (!p.kumpulan) belum.push('Kumpulan industri');
    else { const ada = k.kumpulan_industri.includes(p.kumpulan); nilai(PEMBERAT.kumpulan, ada ? 1 : 0, { tanda: ada ? 'ya' : 'tidak', teks: `Kumpulan industri: ${p.kumpulan}` }); }
  }
  if (k.sektor.length) {
    if (!p.sektor) belum.push('Sektor');
    else { const ada = k.sektor.includes(p.sektor); nilai(PEMBERAT.sektor, ada ? 1 : 0, { tanda: ada ? 'ya' : 'tidak', teks: `Sektor: ${p.sektor}` }); }
  }
  if (k.lokasi.length) {
    const l = p.lingkaran && /^L[1-5]$/.test(p.lingkaran) ? p.lingkaran : null;
    if (l) nilai(PEMBERAT.lokasi, k.lokasi.includes(l) ? 1 : 0, { tanda: k.lokasi.includes(l) ? 'ya' : 'tidak', teks: `Lokasi ${l}` });
    else if (p.negeri && p.negeri !== 'Johor') nilai(PEMBERAT.lokasi, 0, { tanda: 'tidak', teks: `Lokasi: ${p.negeri}` });
    else if (p.negeri === 'Johor' && k.lokasi.includes('L1') && k.lokasi.includes('L2')) nilai(PEMBERAT.lokasi, 1, { tanda: 'ya', teks: 'Lokasi: Johor' });
    else belum.push('Lokasi (zon belum dinyatakan)');
  }
  if (k.kapasiti_perlu) {
    if (!p.kapasiti) belum.push('Kapasiti');
    else { const ada = p.kapasiti !== '>75%'; nilai(PEMBERAT.kapasiti, ada ? 1 : 0, { tanda: ada ? 'ya' : 'tidak', teks: ada ? `Ruang kapasiti (guna ${p.kapasiti})` : 'Kapasiti hampir penuh (>75%)' }); }
  }
  if (k.pengalaman_mnc) {
    const ada = p.tier.some((t) => TIER_MNC.includes(t));
    if (ada) nilai(PEMBERAT.pengalaman, 1, { tanda: 'ya', teks: `Pengalaman membekal MNC (${p.tier.filter((t) => TIER_MNC.includes(t)).join(', ')})` });
    else if (p.tier.includes('Belum terlibat')) nilai(PEMBERAT.pengalaman, 0, { tanda: 'tidak', teks: 'Belum pernah membekal kepada MNC' });
    else belum.push('Pengalaman membekal MNC');
  }
  if (k.eksport_perlu) {
    if (!p.eksport_status) belum.push('Eksport');
    else { const ada = p.eksport_status === 'Ya'; nilai(PEMBERAT.eksport, ada ? 1 : 0, { tanda: ada ? 'ya' : 'tidak', teks: ada ? 'Pernah mengeksport' : 'Belum mengeksport' }); }
  }

  return {
    kelas: kurang.length ? 'hampir' : 'calon',
    kategori, wajib, kurang,
    skor: boleh ? Math.round((100 * dapat) / boleh) : null,
    diutamakan, belumDigunakan: belum,
  };
}

export const labelKategori = (k: string) => label(KATEGORI, k);

export function susun<T extends { r: Hasil; s: { nama: string } }>(x: T[]) {
  return x.sort((a, b) => (a.r.kelas === b.r.kelas ? 0 : a.r.kelas === 'calon' ? -1 : 1) || (b.r.skor ?? -1) - (a.r.skor ?? -1) || a.s.nama.localeCompare(b.s.nama));
}
