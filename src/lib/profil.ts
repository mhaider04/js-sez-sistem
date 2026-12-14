import 'server-only';
import { q } from './db';

export const SEKTOR = [
  'Pembuatan', 'Logistik', 'Tenaga', 'Ekonomi Digital', 'Ekonomi Hijau', 'Jaminan Makanan',
  'Pelancongan', 'Kesihatan', 'Pendidikan', 'Perkhidmatan Perniagaan', 'Perkhidmatan Kewangan',
];
export const NEGERI = ['Johor', 'Melaka', 'Negeri Sembilan', 'Selangor', 'Kuala Lumpur', 'Pahang', 'Lain-lain'];
export const JENIS_SIJIL = [
  'ISO 9001', 'ISO 14001', 'ISO 45001', 'ISO 13485', 'IATF 16949', 'AS9100', 'ISO 22000',
  'HACCP', 'GMP', 'Halal JAKIM', 'MeSTI', 'SIRIM', 'CIDB',
];

export type Profil = {
  id: number; jenis: 'pks' | 'mnc'; nama: string;
  sektor: string | null; negeri: string | null; lokasi: string | null;
  perihal: string | null; produk: string | null; kapasiti: string | null;
  eksport: boolean; keperluan_sijil: string[]; keperluan_lain: string | null;
  dikemaskini: string;
};
export type Sijil = {
  id: number; profil_id: number; jenis: string; no_sijil: string | null; badan: string | null;
  tarikh_luput: string | null; fail_path: string | null; fail_nama: string | null;
};
export type Tender = {
  id: number; profil_id: number; tajuk: string; penerangan: string | null; kuantiti: string | null;
  lokasi: string | null; sijil_wajib: string[]; tarikh_tutup: string | null; status: 'Dibuka' | 'Ditutup';
  dicipta: string; mnc?: string;
};

const PROFIL = `id, jenis, nama, sektor, negeri, lokasi, perihal, produk, kapasiti, eksport, keperluan_sijil, keperluan_lain, dikemaskini::text`;
const SIJIL = `id, profil_id, jenis, no_sijil, badan, tarikh_luput::text, fail_path, fail_nama`;
const TENDER = `t.id, t.profil_id, t.tajuk, t.penerangan, t.kuantiti, t.lokasi, t.sijil_wajib, t.tarikh_tutup::text, t.status, t.dicipta::text`;

export const senaraiProfil = () => q<Profil>(`SELECT ${PROFIL} FROM demo_profil ORDER BY lower(nama)`);
export const satuProfil = async (id: number) => (await q<Profil>(`SELECT ${PROFIL} FROM demo_profil WHERE id = $1`, [id]))[0];
export const sijilProfil = (id: number) => q<Sijil>(`SELECT ${SIJIL} FROM demo_sijil WHERE profil_id = $1 ORDER BY jenis`, [id]);
export const semuaSijil = () => q<Sijil>(`SELECT ${SIJIL} FROM demo_sijil`);
export const tenderProfil = (id: number) =>
  q<Tender>(`SELECT ${TENDER} FROM demo_tender t WHERE t.profil_id = $1 ORDER BY t.status, t.tarikh_tutup NULLS LAST, t.id DESC`, [id]);
export const semuaTender = () =>
  q<Tender>(`SELECT ${TENDER}, p.nama AS mnc FROM demo_tender t JOIN demo_profil p ON p.id = t.profil_id ORDER BY t.status, t.tarikh_tutup NULLS LAST, t.id DESC`);
export const satuTender = async (id: number) =>
  (await q<Tender>(`SELECT ${TENDER}, p.nama AS mnc FROM demo_tender t JOIN demo_profil p ON p.id = t.profil_id WHERE t.id = $1`, [id]))[0];

export const hariIni = () => new Date().toISOString().slice(0, 10);
export const sijilAktif = (s: Sijil) => !s.tarikh_luput || s.tarikh_luput >= hariIni();

// Semakan sijil sahaja (padanan potensi, bukan kelayakan): sijil wajib yang ada dan masih sah.
export function semakSijil(wajib: string[], sijil: Sijil[]) {
  const ada = new Set(sijil.filter(sijilAktif).map((s) => s.jenis));
  const dipenuhi = wajib.filter((w) => ada.has(w));
  const kurang = wajib.filter((w) => !ada.has(w));
  return { dipenuhi, kurang, lengkap: kurang.length === 0 };
}

export const tarikhBM = (d: string | null) =>
  d ? new Date(`${d.slice(0, 10)}T00:00:00`).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '–';

export const statusTender = (t: Tender) =>
  t.status === 'Ditutup' ? { teks: 'Ditutup', nada: 'biasa' as const }
  : t.tarikh_tutup && t.tarikh_tutup < hariIni() ? { teks: 'Tamat tempoh', nada: 'amaran' as const }
  : { teks: 'Dibuka', nada: 'ok' as const };
