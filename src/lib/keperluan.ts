import 'server-only';
import { q } from './db';
import { padankan, type Padanan, type Pembekal } from './rujukan';

export type BarisKeperluan = {
  id: number; syarikat_id: string; mnc: string; tajuk: string; keterangan: string | null; kategori: string[]; jenis_bahan: string[];
  sijil_wajib: string[]; kuantiti: string | null; tarikh_tutup: string | null; sumber: string; status: 'Dibuka' | 'Ditutup';
  dicipta: string; dicipta_oleh: string | null; minat: number;
};

export const SELECT_KEPERLUAN = `SELECT k.*, s.nama AS mnc, (SELECT count(*)::int FROM minat m WHERE m.keperluan_id = k.id) AS minat
  FROM keperluan k JOIN syarikat s ON s.id = k.syarikat_id`;

export type PembekalPenuh = Pembekal & { saiz: string | null; kelas_kesediaan: string | null; papar_kepada_mnc: boolean; produk: string | null };

// Pembekal yang boleh dipadankan: aktif dan mempunyai kategori bekalan.
// Untuk MNC, hanya pembekal yang bersetuju profil dipaparkan (NFR-01).
export async function pembekalBolehPadan(untukMnc: boolean) {
  return q<PembekalPenuh>(
    `SELECT id, nama, negeri, kategori, jenis_bahan, sijil, kapasiti, skor_kesediaan, tahap_pengesahan, saiz, kelas_kesediaan, papar_kepada_mnc, produk
     FROM syarikat WHERE jenis = 'pembekal' AND status = 'aktif' AND cardinality(kategori) > 0 ${untukMnc ? 'AND papar_kepada_mnc' : ''}`);
}

export function senaraiPadanan(k: BarisKeperluan, pembekal: PembekalPenuh[]) {
  return pembekal
    .map((s) => ({ s, r: padankan(s, k) }))
    .filter((x): x is { s: PembekalPenuh; r: Padanan } => x.r !== null)
    .sort((a, b) => b.r.skor - a.r.skor);
}
