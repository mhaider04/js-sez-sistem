import 'server-only';
import { q } from './db';
import padanan from '../../data-src/padanan.json';
import pembetulan from '../../data-src/pembetulan.json';
import masterList from '../../public/data/syarikat.json';
import { kelasKesediaan } from './rujukan';

type Rekod = Record<string, unknown>;

async function masukkan(rows: Rekod[]) {
  const LAJUR = ['id', 'jenis', 'nama', 'negeri', 'bandar', 'daerah', 'zon', 'lingkaran', 'sektor', 'kumpulan', 'iso', 'eksport', 'sumber',
    'kategori', 'jenis_bahan', 'sijil', 'sijil_teks', 'produk', 'saiz', 'jualan', 'kapasiti', 'tahun', 'tier', 'kesediaan', 'skor_kesediaan',
    'kelas_kesediaan', 'persetujuan', 'asal', 'zon_jssez', 'papar_kepada_mnc'];
  const jenisLajur: Record<string, string> = {
    iso: 'boolean', eksport: 'boolean', papar_kepada_mnc: 'boolean', skor_kesediaan: 'int', kesediaan: 'jsonb',
    kategori: 'text[]', sijil: 'text[]', tier: 'text[]', zon_jssez: 'text[]',
  };
  for (let i = 0; i < rows.length; i += 500) {
    const batch = rows.slice(i, i + 500);
    await q(
      `INSERT INTO syarikat (${LAJUR.join(',')})
       SELECT ${LAJUR.join(',')} FROM jsonb_to_recordset($1::jsonb) AS r(${LAJUR.map((c) => `${c} ${jenisLajur[c] ?? 'text'}`).join(', ')})
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(batch)],
    );
  }
}

// Import rekod sedia ada: Master List (profil asas), 45 profil soal selidik dan 20 MNC (FR-04). Selamat diulang.
export async function importRekodAsal() {
  const pb = (pembetulan as { padanan: Record<string, Rekod> }).padanan;
  const betul = <T extends Rekod>(x: T): T => {
    const p = pb[x.id as string];
    if (!p) return x;
    const y: Rekod = { ...x };
    for (const [k, v] of Object.entries(p)) if (!k.startsWith('_')) y[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...(y[k] as Rekod), ...v } : v;
    if (p.kesediaan) {
      y.skorKesediaan = Object.values(y.kesediaan as Record<string, number>).reduce((a, b) => a + b, 0);
      y.kelasKesediaan = kelasKesediaan(y.skorKesediaan as number);
    }
    return y as T;
  };

  const ml = (masterList as Rekod[]).map((r) => ({
    id: r.id, jenis: 'pembekal', nama: r.n, negeri: r.ng, bandar: r.b, daerah: r.d, zon: r.z, lingkaran: r.l, sektor: r.s, kumpulan: r.k,
    iso: r.iso, eksport: r.eks, sumber: 'Master List', kategori: [], sijil: r.iso ? ['ISO9001'] : [], tier: [], zon_jssez: [], papar_kepada_mnc: false,
  }));
  const pks = padanan.pembekal.map((x) => betul(x as unknown as Rekod)).map((s) => ({
    id: s.id, jenis: 'pembekal', nama: s.nama, negeri: s.negeri, sektor: (s.sektor as string[])?.[0] ?? null, iso: (s.sijil as string[]).includes('ISO9001'),
    eksport: false, sumber: 'Soal selidik', kategori: s.kategori, jenis_bahan: s.jenisBahan, sijil: s.sijil, sijil_teks: s.sijilTeks, produk: s.produk,
    saiz: s.saiz, jualan: s.jualan, kapasiti: s.kapasiti, tahun: s.tahun, tier: s.tier, kesediaan: s.kesediaan, skor_kesediaan: s.skorKesediaan,
    kelas_kesediaan: s.kelasKesediaan, persetujuan: s.persetujuan, zon_jssez: [], papar_kepada_mnc: s.persetujuan === 'Ya',
  }));
  const mnc = padanan.mnc.map((m) => ({
    id: m.id, jenis: 'mnc', nama: m.nama, sektor: m.sektor?.[0] ?? null, iso: false, eksport: false, sumber: 'Soal selidik',
    kategori: m.kategori, sijil: [], tier: [], asal: m.asal, zon_jssez: m.zon, papar_kepada_mnc: false,
  }));
  await masukkan([...ml, ...pks, ...mnc]);

  const ada = await q<{ n: number }>(`SELECT count(*)::int AS n FROM keperluan WHERE sumber = 'Soal selidik'`);
  if (!ada[0].n) {
    for (const m of padanan.mnc) {
      await q(
        `INSERT INTO keperluan (syarikat_id, tajuk, keterangan, kategori, jenis_bahan, sijil_wajib, sumber, dicipta_oleh)
         VALUES ($1,$2,$3,$4,$5,$6,'Soal selidik','import')`,
        [m.id, 'Keperluan umum perolehan tempatan', [m.faktorKeputusan && `Faktor keputusan: ${m.faktorKeputusan}`, m.syaratWajib && `Syarat wajib: ${m.syaratWajib}`].filter(Boolean).join('\n') || null,
          m.kategori, m.jenisBahan ?? [], m.sijilWajib],
      );
    }
  }
  // Sijil yang diisytiharkan dalam soal selidik dimasukkan sebagai "menunggu" pengesahan pentadbir.
  // Hanya sijil yang disahkan dikira sebagai keperluan wajib dalam padanan (CLAUDE.md 5.1).
  await q(`INSERT INTO sijil_pks (syarikat_id, kod, sumber)
    SELECT s.id, unnest(s.sijil), 'Soal selidik' FROM syarikat s
    WHERE s.sumber = 'Soal selidik' AND s.jenis = 'pembekal'
      AND NOT EXISTS (SELECT 1 FROM sijil_pks x WHERE x.syarikat_id = s.id AND x.sumber = 'Soal selidik')`);
  const [n] = await q<{ n: number }>('SELECT count(*)::int AS n FROM syarikat');
  return n.n;
}

// Mod demo: pangkalan data diisi secara automatik pada kali pertama portal dibuka.
export async function pastikanBenih() {
  const [{ n }] = await q<{ n: number }>(`SELECT count(*)::int AS n FROM syarikat WHERE sumber = 'Soal selidik'`);
  if (!n) await importRekodAsal();
  else {
    await q(`INSERT INTO sijil_pks (syarikat_id, kod, sumber)
      SELECT s.id, unnest(s.sijil), 'Soal selidik' FROM syarikat s
      WHERE s.sumber = 'Soal selidik' AND s.jenis = 'pembekal'
        AND NOT EXISTS (SELECT 1 FROM sijil_pks x WHERE x.syarikat_id = s.id AND x.sumber = 'Soal selidik')`);
  }
}
