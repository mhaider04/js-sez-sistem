// Rujukan bersama: kategori bekalan, sijil, dan peraturan padanan (sama seperti halaman Padanan, pemberat lalai).
import padanan from '../../data-src/padanan.json';

export const KATEGORI: Record<string, string> = padanan.kategori;
export const SIJIL: Record<string, string> = padanan.sijil;
export const JENIS_BAHAN = ['industri', 'makanan', 'perubatan'] as const;
export const SAIZ = ['Mikro', 'Kecil', 'Sederhana', 'Besar'] as const;
export const KAPASITI = ['<25%', '25–50%', '50–75%', '>75%'] as const;
export const TIER = ['Tier 1', 'Tier 2', 'Tier 3', 'Belum terlibat', 'Tidak pasti'] as const;
export const NEGERI = ['Johor', 'Melaka', 'Negeri Sembilan', 'Selangor', 'Kuala Lumpur', 'Pahang', 'Pulau Pinang', 'Perak', 'Kedah', 'Kelantan', 'Terengganu', 'Perlis', 'Sabah', 'Sarawak', 'Putrajaya', 'Labuan'];
export const ASPEK = [
  { k: 'pensijilan', l: 'Pensijilan', pilihan: ['Tiada sijil', 'Sedang dalam proses / satu sijil', 'Dua sijil piawai atau lebih'] },
  { k: 'keupayaan', l: 'Keupayaan memenuhi standard antarabangsa', pilihan: ['Belum mampu', 'Sebahagian', 'Mampu sepenuhnya'] },
  { k: 'pengalamanMNC', l: 'Pengalaman membekal kepada MNC', pilihan: ['Tiada', 'Pernah sekali-sekala', 'Pembekal tetap'] },
  { k: 'hubunganJSSEZ', l: 'Hubungan dengan pelabur JS-SEZ', pilihan: ['Tiada', 'Pernah berbincang', 'Sudah membekal'] },
] as const;
export const kelasKesediaan = (n: number) => (n >= 6 ? 'Sedia' : n >= 4 ? 'Hampir Sedia' : n >= 2 ? 'Sedang Membangun' : 'Kesediaan Rendah');

const PHYS = ['RAW', 'PACK', 'MACH', 'LOG', 'FAC', 'LEASE', 'FNB', 'STAFF'];
export const BOLEH_SEMAK = ['ISO9001', 'ISO14001', 'ISO45001', 'ISO27001', 'IATF', 'HACCP', 'HALAL'];

export type Pembekal = {
  id: string; nama: string; negeri: string | null; kategori: string[]; jenis_bahan: string | null;
  sijil: string[]; kapasiti: string | null; skor_kesediaan: number | null; tahap_pengesahan: number;
};
export type Keperluan = { kategori: string[]; jenis_bahan: string[]; sijil_wajib: string[] };
export type Padanan = {
  skor: number; status: 'Layak' | 'Hampir layak' | 'Jurang besar';
  kategori: string[]; dipegang: string[]; jurang: string[]; perluSemak: string[];
};

function berkaitan(kod: string, cats: string[], jenisBahan: string | null) {
  switch (kod) {
    case 'ISO9001': return true;
    case 'ISO14001': case 'ISO45001': return cats.some((c) => PHYS.includes(c));
    case 'ISO27001': return cats.some((c) => c === 'IT' || c === 'PRO');
    case 'IATF': return cats.some((c) => c === 'MACH' || (c === 'RAW' && jenisBahan === 'industri'));
    case 'HACCP': case 'HALAL': return cats.includes('FNB') || (jenisBahan === 'makanan' && cats.some((c) => c === 'RAW' || c === 'PACK'));
  }
  return false;
}
const SKOR_KAPASITI: Record<string, number> = { '<25%': 10, '25–50%': 10, '50–75%': 6, '>75%': 2 };

export function padankan(s: Pembekal, k: Keperluan): Padanan | null {
  const bahan = k.jenis_bahan.length ? k.jenis_bahan : [...JENIS_BAHAN];
  const cats = s.kategori.filter((c) => k.kategori.includes(c) && (c !== 'RAW' || (s.jenis_bahan != null && bahan.includes(s.jenis_bahan))));
  if (!cats.length) return null;
  const req = k.sijil_wajib.filter((c) => BOLEH_SEMAK.includes(c) && berkaitan(c, cats, s.jenis_bahan));
  const dipegang = req.filter((c) => s.sijil.includes(c));
  const jurang = req.filter((c) => !s.sijil.includes(c));
  const skor = (cats.length > 1 ? 40 : 35)
    + (req.length ? Math.round((25 * dipegang.length) / req.length) : 25)
    + (s.negeri === 'Johor' ? 10 : s.negeri ? 5 : 3)
    + (s.kapasiti ? SKOR_KAPASITI[s.kapasiti] ?? 5 : 5)
    + Math.round((10 * (s.skor_kesediaan ?? 0)) / 8)
    + ([0, 3, 5][s.tahap_pengesahan] ?? 0);
  const status = jurang.length === 0 ? 'Layak' : jurang.length <= 2 ? 'Hampir layak' : 'Jurang besar';
  return { skor, status, kategori: cats, dipegang, jurang, perluSemak: k.sijil_wajib.filter((c) => !BOLEH_SEMAK.includes(c)) };
}

export const label = (peta: Record<string, string>, kod: string) => peta[kod] ?? kod;
