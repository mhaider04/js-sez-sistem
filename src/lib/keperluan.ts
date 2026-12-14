import 'server-only';
import { q } from './db';
import { padankanPosting, susun, type Hasil, type PksEnjin, type SijilPks } from './enjin';

export type BarisKeperluan = {
  id: number; syarikat_id: string; mnc: string; tajuk: string; keterangan: string | null; produk: string | null; kategori: string[];
  jenis_bahan: string[]; sijil_wajib: string[]; kumpulan_industri: string[]; sektor: string[]; proses: string[];
  kapasiti_perlu: boolean; pengalaman_mnc: boolean; lokasi: string[]; eksport_perlu: boolean; lokasi_penghantaran: string | null;
  kuantiti: string | null; tarikh_tutup: string | null; sumber: string; status: 'Dibuka' | 'Ditutup';
  dicipta: string; dicipta_oleh: string | null; minat: number;
};

export const SELECT_KEPERLUAN = `SELECT k.*, s.nama AS mnc, (SELECT count(*)::int FROM minat m WHERE m.keperluan_id = k.id) AS minat
  FROM keperluan k JOIN syarikat s ON s.id = k.syarikat_id`;

export type PksPenuh = PksEnjin & { saiz: string | null; kelas_kesediaan: string | null; papar_kepada_mnc: boolean; sumber: string };

const SELECT_PKS = `SELECT s.id, s.nama, s.negeri, s.lingkaran, s.sektor, s.kumpulan, s.kategori, s.proses, s.produk, s.kapasiti, s.tier,
  s.eksport_status, s.saiz, s.kelas_kesediaan, s.papar_kepada_mnc, s.sumber,
  COALESCE((SELECT json_agg(json_build_object('kod', x.kod, 'status', x.status, 'tarikh_luput', x.tarikh_luput)) FROM sijil_pks x WHERE x.syarikat_id = s.id), '[]') AS sijil
  FROM syarikat s`;

// PKS platform yang boleh dipadankan: aktif dan mempunyai kategori bekalan.
// Untuk MNC, hanya PKS yang bersetuju profil dipaparkan.
export async function pksBolehPadan(untukMnc: boolean) {
  return q<PksPenuh>(`${SELECT_PKS} WHERE s.jenis = 'pembekal' AND s.status = 'aktif' AND cardinality(s.kategori) > 0 ${untukMnc ? 'AND s.papar_kepada_mnc' : ''}`);
}

export async function pksSatu(id: string) {
  const [p] = await q<PksPenuh>(`${SELECT_PKS} WHERE s.id = $1`, [id]);
  return p ?? null;
}

export function senaraiPadanan(k: BarisKeperluan, pks: PksPenuh[]) {
  return susun(pks.map((s) => ({ s, r: padankanPosting(s, k) })).filter((x): x is { s: PksPenuh; r: Hasil } => x.r !== null));
}

export type { SijilPks };
