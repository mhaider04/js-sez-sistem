// Rujukan bersama: kategori bekalan, sijil dan pilihan borang. Enjin padanan berada dalam enjin.ts.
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

export const PERINGKAT = ['Minat dinyatakan', 'Disenarai pendek', 'Dihubungi', 'Penilaian vendor', 'Kontrak direkodkan', 'Tidak diteruskan'] as const;

export const label = (peta: Record<string, string>, kod: string) => peta[kod] ?? kod;
