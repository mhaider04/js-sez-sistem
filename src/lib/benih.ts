import 'server-only';
import padanan from '../../data-src/padanan.json';
import pembetulan from '../../data-src/pembetulan.json';
import tenderContoh from '../../data-src/tender_contoh.json';
import { q } from './db';

// Profil benih: 45 PKS dan 20 MNC daripada data soal selidik platform padanan (data-src/padanan.json),
// selepas pembetulan pasukan kajian (data-src/pembetulan.json). Dimasukkan sekali sahaja (ikut kod).
export const SUMBER_BENIH = 'Soal selidik platform padanan 2026';

type Rekod = Record<string, unknown> & { id: string; nama: string };
const D = padanan as unknown as {
  kategori: Record<string, string>; sijil: Record<string, string>;
  pembekal: Rekod[]; mnc: Rekod[];
};
const BETUL = (pembetulan as unknown as { padanan: Record<string, Record<string, unknown>> }).padanan;

function betulkan(x: Rekod): Rekod {
  const p = BETUL[x.id];
  if (!p) return x;
  const y: Rekod = { ...x };
  for (const [k, v] of Object.entries(p)) {
    if (k.startsWith('_')) continue;
    y[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...(x[k] as object), ...v } : v;
  }
  return y;
}

const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
const sertai = (bahagian: [string, unknown][]) =>
  bahagian.filter(([, v]) => str(v)).map(([k, v]) => `${k}: ${str(v)}`).join('\n') || null;
const kat = (v: unknown) => arr(v).map((k) => D.kategori[k] ?? k);

// Jawapan soal selidik (Inggeris) -> BM. Nilai lain dikekalkan seperti dijawab.
const BM: Record<string, string> = {
  'More than 10 years': 'Lebih 10 tahun', '6 to 10 years': '6 hingga 10 tahun', '3 to 5 years': '3 hingga 5 tahun', 'Less than 3 years': 'Kurang 3 tahun',
  'Already operating': 'Sudah beroperasi', 'Exploring feasibility only': 'Kajian kebolehlaksanaan',
  'Under construction / committed investment': 'Dalam pembinaan / pelaburan komited', 'In final decision stage': 'Peringkat keputusan akhir',
  'More than 500': 'Lebih 500', 'Less than 50': 'Kurang 50',
};
const bm = (v: unknown) => {
  const t = str(v);
  return t ? (BM[t] ?? t.replace(/^Less than /, 'Kurang ').replace(/^More than /, 'Lebih ').replace(/ million/g, ' juta')) : null;
};
// Label sektor soal selidik -> 11 sektor JS-SEZ.
const SEKTOR_JSSEZ: Record<string, string> = {
  'Perkhidmatan perniagaan': 'Perkhidmatan Perniagaan', 'Perkhidmatan kewangan': 'Perkhidmatan Kewangan',
  'Keselamatan makanan': 'Jaminan Makanan', 'Penjagaan kesihatan': 'Kesihatan', 'Ekonomi digital': 'Ekonomi Digital', 'Ekonomi hijau': 'Ekonomi Hijau',
};
const sektor = (v: unknown) => {
  const a = arr(v);
  const s = a.find((x) => x !== 'Lain-lain') ?? a[0];
  return s ? (SEKTOR_JSSEZ[s] ?? s) : null;
};

let sedang: Promise<void> | undefined;

export function pastikanBenih() {
  sedang ??= (async () => {
    // Sekali sahaja: profil benih yang dipadam pentadbir tidak dimasukkan semula.
    const [siap] = await q("SELECT 1 FROM demo_meta WHERE kunci = 'benih_padanan'");
    if (!siap) await benihProfil();
    const [adaContoh] = await q("SELECT 1 FROM demo_meta WHERE kunci = 'tender_contoh'");
    if (!adaContoh) await benihTenderContoh();
    const [adaKat] = await q("SELECT 1 FROM demo_meta WHERE kunci = 'tender_contoh_kategori'");
    if (!adaKat) await kategoriTenderContoh();
  })().catch((e) => {
    sedang = undefined;
    throw e;
  });
  return sedang;
}

async function benihProfil() {
    for (const x of D.pembekal.map(betulkan)) {
      const [r] = await q<{ id: number }>(
        `INSERT INTO demo_profil (kod, sumber, jenis, nama, sektor, negeri, produk, kapasiti, saiz, kategori, perihal)
         VALUES ($1,$2,'pks',$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (kod) DO NOTHING RETURNING id`,
        [
          x.id, SUMBER_BENIH, x.nama, sektor(x.sektor), str(x.negeri), str(x.produk),
          str(x.kapasiti) ? `Penggunaan kapasiti semasa: ${str(x.kapasiti)}` : null, str(x.saiz), kat(x.kategori),
          sertai([['Jualan tahunan', bm(x.jualan)], ['Tempoh beroperasi', bm(x.tahun)], ['Catatan pensijilan (soal selidik)', x.sijilTeks]]),
        ],
      );
      if (!r) continue;
      for (const c of arr(x.sijil)) {
        await q('INSERT INTO demo_sijil (profil_id, jenis, sumber) VALUES ($1,$2,$3)', [r.id, D.sijil[c] ?? c, 'Dilapor dalam soal selidik']);
      }
    }

    for (const x of D.mnc.map(betulkan)) {
      const zon = arr(x.zon).filter((z) => z !== 'Lain-lain');
      const wajib = arr(x.sijilWajib).filter((c) => c !== 'OTHER').map((c) => D.sijil[c] ?? c);
      await q(
        `INSERT INTO demo_profil (kod, sumber, jenis, nama, sektor, negeri, lokasi, kategori, keperluan_sijil, keperluan_lain, perihal)
         VALUES ($1,$2,'mnc',$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (kod) DO NOTHING`,
        [
          x.id, SUMBER_BENIH, x.nama, sektor(x.sektor), zon.length ? 'Johor' : null, zon.join(', ') || null,
          kat(x.kategori), wajib,
          sertai([['Sijil lain yang disyaratkan', x.sijilLain], ['Syarat wajib lain', x.syaratWajib], ['Faktor utama pemilihan pembekal', x.faktorKeputusan]]),
          sertai([['Negara asal', x.asal], ['Status operasi di JS-SEZ', bm(x.status)], ['Bilangan pekerja', bm(x.pekerja)]]),
        ],
      );
    }
    await q("INSERT INTO demo_meta (kunci, nilai) VALUES ('benih_padanan', $1) ON CONFLICT (kunci) DO NOTHING", [SUMBER_BENIH]);
}

// 30 tender CONTOH (bukan tender sebenar) untuk demo, dibina daripada kategori, sijil dan zon MNC dalam soal selidik.
// Dimasukkan sekali sahaja; tarikh tutup dikira dari tarikh dimasukkan. Dibuang melalui butang pentadbir di /padanan/tender/.
type TC = { mnc: string; tajuk: string; penerangan: string; kategori: string[]; kuantiti: string; sijil: string[]; hari: number; status?: string };
const SENARAI_TC = (tenderContoh as unknown as { tender: TC[] }).tender;
async function benihTenderContoh() {
  // Tuntut penanda dahulu supaya dua instans pelayan tidak memasukkan tender yang sama dua kali.
  const [tuntut] = await q("INSERT INTO demo_meta (kunci, nilai) VALUES ('tender_contoh', 'data-src/tender_contoh.json') ON CONFLICT (kunci) DO NOTHING RETURNING kunci");
  if (!tuntut) return;
  try {
    await masukTenderContoh();
  } catch (e) {
    await q('DELETE FROM demo_tender WHERE contoh');
    await q("DELETE FROM demo_meta WHERE kunci = 'tender_contoh'");
    throw e;
  }
}

async function masukTenderContoh() {
  const hari0 = Date.now();
  for (const t of SENARAI_TC) {
    const [m] = await q<{ id: number; lokasi: string | null }>("SELECT id, lokasi FROM demo_profil WHERE kod = $1 AND jenis = 'mnc'", [t.mnc]);
    if (!m) continue;
    const tutup = new Date(hari0 + t.hari * 864e5).toISOString().slice(0, 10);
    await q(
      `INSERT INTO demo_tender (profil_id, tajuk, penerangan, kuantiti, lokasi, sijil_wajib, tarikh_tutup, status, contoh, kategori)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,$9)`,
      [m.id, t.tajuk, t.penerangan, t.kuantiti, m.lokasi ?? 'Johor', t.sijil, tutup, t.status === 'Ditutup' ? 'Ditutup' : 'Dibuka', t.kategori],
    );
  }
}

export const KATEGORI = Object.values(D.kategori);
export const SIJIL_PADANAN = Object.entries(D.sijil).filter(([k]) => k !== 'OTHER').map(([, v]) => v);

// Isi kategori bagi tender contoh yang dimasukkan sebelum medan kategori wujud (sekali sahaja).
async function kategoriTenderContoh() {
  const [tuntut] = await q("INSERT INTO demo_meta (kunci, nilai) VALUES ('tender_contoh_kategori', 'data-src/tender_contoh.json') ON CONFLICT (kunci) DO NOTHING RETURNING kunci");
  if (!tuntut) return;
  for (const t of SENARAI_TC) {
    await q("UPDATE demo_tender SET kategori = $1 WHERE contoh AND tajuk = $2 AND kategori = '{}'", [t.kategori, t.tajuk]);
  }
}
