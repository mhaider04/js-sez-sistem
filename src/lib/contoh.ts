import 'server-only';
import { q } from './db';
import { hashKataLaluan, janaKataLaluan } from './akses';
import { kelasKesediaan } from './rujukan';

// Data contoh untuk demonstrasi padanan. Semua syarikat contoh adalah rekaan: ID mengandungi "-CONTOH-",
// nama berakhir "(Contoh)" dan keperluan bersumber 'Contoh'. Tiada maklumat hubungan. Buang dengan buangContoh().

export const AKAUN_CONTOH = { mnc: 'contoh-mnc', syarikat: 'contoh-syarikat' } as const;

const MNC = [
  { id: 'MNC-CONTOH-01', nama: 'Nusantara Elektronik Global (Contoh)', sektor: 'Pembuatan', asal: 'Jepun', zon: ['Pasir Gudang', 'Iskandar Puteri'], produk: 'Pengeluar modul elektronik dan papan litar bercetak untuk pasaran eksport.' },
  { id: 'MNC-CONTOH-02', nama: 'Selatan Foods International (Contoh)', sektor: 'Keselamatan makanan', asal: 'Singapura', zon: ['Sedenak'], produk: 'Pemprosesan makanan halal sejuk beku untuk pasaran serantau.' },
  { id: 'MNC-CONTOH-03', nama: 'Medikal Teknik Asia (Contoh)', sektor: 'Penjagaan kesihatan', asal: 'Jerman', zon: ['Johor Bahru'], produk: 'Pengeluar peranti perubatan pakai buang dalam bilik bersih.' },
];

type Kes = [number, number, number, number];
const PEMBEKAL: { id: string; nama: string; bandar: string; sektor: string; kategori: string[]; jenis_bahan: string | null; sijil: string[];
  saiz: string; kapasiti: string; tier: string[]; kes: Kes; tahap: number; produk: string }[] = [
  { id: 'PKS-CONTOH-01', nama: 'Presisi Logam Iskandar (Contoh)', bandar: 'Pasir Gudang', sektor: 'Pembuatan', kategori: ['MACH', 'RAW'], jenis_bahan: 'industri',
    sijil: ['ISO9001', 'ISO14001', 'ISO45001', 'IATF'], saiz: 'Sederhana', kapasiti: '50–75%', tier: ['Tier 2'], kes: [2, 2, 1, 1], tahap: 2,
    produk: 'Komponen logam tekan dan pemesinan CNC ketepatan tinggi untuk industri elektronik dan automotif.' },
  { id: 'PKS-CONTOH-02', nama: 'Pek Hijau Pasir Gudang (Contoh)', bandar: 'Pasir Gudang', sektor: 'Pembuatan', kategori: ['PACK', 'RAW'], jenis_bahan: 'makanan',
    sijil: ['ISO9001', 'ISO14001', 'HACCP', 'HALAL'], saiz: 'Kecil', kapasiti: '25–50%', tier: ['Tier 3'], kes: [2, 1, 1, 0], tahap: 1,
    produk: 'Pembungkusan kertas boleh kitar semula, kotak beralun dan pembungkusan anti-statik.' },
  { id: 'PKS-CONTOH-03', nama: 'Logistik Tebrau Pantas (Contoh)', bandar: 'Johor Bahru', sektor: 'Logistik', kategori: ['LOG', 'FAC'], jenis_bahan: null,
    sijil: ['ISO9001', 'ISO45001'], saiz: 'Sederhana', kapasiti: '50–75%', tier: ['Tier 1'], kes: [1, 2, 2, 1], tahap: 1,
    produk: 'Pengangkutan kontena, gudang berikat dan penghantaran rentas sempadan ke Singapura.' },
  { id: 'PKS-CONTOH-04', nama: 'Dapur Selera Kulai (Contoh)', bandar: 'Kulai', sektor: 'Keselamatan makanan', kategori: ['FNB'], jenis_bahan: null,
    sijil: ['HACCP', 'HALAL'], saiz: 'Kecil', kapasiti: '<25%', tier: ['Belum terlibat'], kes: [1, 1, 1, 0], tahap: 0,
    produk: 'Katering kantin kilang dan makanan bungkus untuk pekerja syif.' },
  { id: 'PKS-CONTOH-05', nama: 'Digital Siber Nusajaya (Contoh)', bandar: 'Iskandar Puteri', sektor: 'Ekonomi digital', kategori: ['IT', 'PRO'], jenis_bahan: null,
    sijil: ['ISO9001', 'ISO27001', 'PDPA'], saiz: 'Kecil', kapasiti: '25–50%', tier: ['Tier 2'], kes: [2, 1, 1, 1], tahap: 1,
    produk: 'Integrasi sistem MES dan ERP, keselamatan siber dan sokongan IT terurus.' },
  { id: 'PKS-CONTOH-06', nama: 'Rawatan Fasiliti Senai (Contoh)', bandar: 'Senai', sektor: 'Perkhidmatan perniagaan', kategori: ['FAC', 'STAFF', 'TRAIN'], jenis_bahan: null,
    sijil: ['ISO9001'], saiz: 'Mikro', kapasiti: '25–50%', tier: ['Belum terlibat'], kes: [1, 1, 0, 0], tahap: 0,
    produk: 'Penyelenggaraan bilik bersih, pembersihan industri dan latihan keselamatan pekerja.' },
];

const KEPERLUAN: { mnc: string; tajuk: string; kategori: string[]; jenis_bahan?: string[]; sijil: string[]; kuantiti: string; hari: number; keterangan: string }[] = [
  { mnc: 'MNC-CONTOH-01', tajuk: 'Komponen logam tekan untuk pemasangan papan litar', kategori: ['MACH', 'RAW'], jenis_bahan: ['industri'], sijil: ['ISO9001', 'IATF', 'ISO14001'],
    kuantiti: '50,000 unit sebulan', hari: 45, keterangan: 'Bracket dan pelindung logam keluli tahan karat (toleransi ±0.05 mm).\nPenghantaran mingguan ke kilang di Pasir Gudang. Model penyertaan: Tier 2.' },
  { mnc: 'MNC-CONTOH-01', tajuk: 'Pembungkusan anti-statik untuk modul elektronik', kategori: ['PACK'], sijil: ['ISO9001', 'ISO14001'],
    kuantiti: '20,000 kotak sebulan', hari: 30, keterangan: 'Kotak beralun dengan sisipan busa anti-statik. Keutamaan kepada bahan boleh kitar semula.' },
  { mnc: 'MNC-CONTOH-01', tajuk: 'Logistik dan pergudangan dari Pasir Gudang ke Singapura', kategori: ['LOG'], sijil: ['ISO9001', 'ISO45001'],
    kuantiti: '40 kontena sebulan', hari: 60, keterangan: 'Pengangkutan barang siap ke pelabuhan dan gudang berikat. Perlu pengesanan penghantaran masa nyata.' },
  { mnc: 'MNC-CONTOH-01', tajuk: 'Sistem pemantauan pengeluaran (MES) dan sokongan IT', kategori: ['IT', 'PRO'], sijil: ['ISO27001', 'PDPA'],
    kuantiti: 'Kontrak 2 tahun', hari: 40, keterangan: 'Integrasi MES dengan ERP sedia ada, papan pemuka pengeluaran dan sokongan 24/7.' },
  { mnc: 'MNC-CONTOH-02', tajuk: 'Bahan mentah makanan halal: tepung dan minyak sayuran', kategori: ['RAW'], jenis_bahan: ['makanan'], sijil: ['ISO9001', 'HACCP', 'HALAL'],
    kuantiti: '15 tan sebulan', hari: 35, keterangan: 'Bekalan berterusan dengan sijil analisis bagi setiap lot. Penghantaran ke Sedenak.' },
  { mnc: 'MNC-CONTOH-02', tajuk: 'Katering kantin kilang untuk 800 pekerja', kategori: ['FNB'], sijil: ['HALAL', 'HACCP'],
    kuantiti: '2,400 hidangan sehari', hari: 25, keterangan: 'Tiga syif sehari. Menu berkhasiat dan pilihan vegetarian.' },
  { mnc: 'MNC-CONTOH-03', tajuk: 'Penyelenggaraan bilik bersih dan fasiliti', kategori: ['FAC', 'STAFF'], sijil: ['ISO9001', 'ISO45001', 'ISO14001'],
    kuantiti: '3 dewan bilik bersih ISO Kelas 7', hari: 50, keterangan: 'Pembersihan harian, pemantauan zarah dan penyelenggaraan HVAC berjadual.' },
  { mnc: 'MNC-CONTOH-03', tajuk: 'Latihan GMP dan keselamatan pekerja', kategori: ['TRAIN', 'PRO'], sijil: ['ISO9001'],
    kuantiti: '12 sesi setahun', hari: 20, keterangan: 'Latihan Amalan Pengilangan Baik (GMP) dan keselamatan pekerjaan untuk pekerja baharu.' },
];

const MINAT: [number, string, string][] = [
  [0, 'PKS-CONTOH-01', 'Kami membekal komponen serupa kepada dua pengeluar elektronik di Pasir Gudang.'],
  [1, 'PKS-CONTOH-02', 'Boleh sediakan sampel dalam dua minggu.'],
  [2, 'PKS-CONTOH-03', ''],
  [3, 'PKS-CONTOH-05', 'Pernah melaksanakan integrasi MES untuk kilang separa konduktor.'],
];

export async function adaContoh() {
  const [r] = await q<{ n: number }>(`SELECT count(*)::int AS n FROM keperluan WHERE sumber = 'Contoh'`);
  return r.n;
}

export async function buangContoh() {
  await q(`DELETE FROM minat WHERE syarikat_id LIKE '%-CONTOH-%' OR keperluan_id IN (SELECT id FROM keperluan WHERE sumber = 'Contoh' OR syarikat_id LIKE '%-CONTOH-%')`);
  await q(`DELETE FROM keperluan WHERE sumber = 'Contoh' OR syarikat_id LIKE '%-CONTOH-%'`);
  await q(`DELETE FROM akaun WHERE syarikat_id LIKE '%-CONTOH-%' OR nama_pengguna IN ($1, $2)`, [AKAUN_CONTOH.mnc, AKAUN_CONTOH.syarikat]);
  await q(`DELETE FROM syarikat WHERE id LIKE '%-CONTOH-%'`);
}

// Muat (atau muat semula) data contoh. Kata laluan akaun contoh dijana semula setiap kali dan dipulangkan sekali.
export async function muatContoh() {
  await buangContoh();
  for (const m of MNC) {
    await q(`INSERT INTO syarikat (id, jenis, nama, negeri, sektor, sumber, asal, zon_jssez, produk) VALUES ($1,'mnc',$2,'Johor',$3,'Contoh',$4,$5,$6)`,
      [m.id, m.nama, m.sektor, m.asal, m.zon, m.produk]);
  }
  for (const p of PEMBEKAL) {
    const kes = { pensijilan: p.kes[0], keupayaan: p.kes[1], pengalamanMNC: p.kes[2], hubunganJSSEZ: p.kes[3] };
    const skor = p.kes.reduce((a, b) => a + b, 0);
    await q(
      `INSERT INTO syarikat (id, jenis, nama, negeri, bandar, daerah, sektor, sumber, kategori, jenis_bahan, sijil, iso, produk, saiz, kapasiti, tier,
        kesediaan, skor_kesediaan, kelas_kesediaan, persetujuan, papar_kepada_mnc, tahap_pengesahan)
       VALUES ($1,'pembekal',$2,'Johor',$3,$4,$5,'Contoh',$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'Ya',true,$17)`,
      [p.id, p.nama, p.bandar, p.bandar === 'Kulai' || p.bandar === 'Senai' ? 'Kulai' : 'Johor Bahru', p.sektor, p.kategori, p.jenis_bahan, p.sijil,
        p.sijil.includes('ISO9001'), p.produk, p.saiz, p.kapasiti, p.tier, JSON.stringify(kes), skor, kelasKesediaan(skor), p.tahap],
    );
  }
  const ids: number[] = [];
  for (const k of KEPERLUAN) {
    const [r] = await q<{ id: number }>(
      `INSERT INTO keperluan (syarikat_id, tajuk, keterangan, kategori, jenis_bahan, sijil_wajib, kuantiti, tarikh_tutup, sumber, dicipta_oleh)
       VALUES ($1,$2,$3,$4,$5,$6,$7,(now() + ($8 || ' days')::interval)::date,'Contoh','contoh') RETURNING id`,
      [k.mnc, k.tajuk, k.keterangan, k.kategori, k.jenis_bahan ?? [], k.sijil, k.kuantiti, String(k.hari)],
    );
    ids.push(r.id);
  }
  for (const [i, s, nota] of MINAT) await q('INSERT INTO minat (keperluan_id, syarikat_id, nota) VALUES ($1,$2,$3)', [ids[i], s, nota || null]);

  const klMnc = janaKataLaluan(), klSy = janaKataLaluan();
  await q(`INSERT INTO akaun (nama_pengguna, hash, peranan, syarikat_id) VALUES ($1,$2,'mnc',$3), ($4,$5,'syarikat',$6)`,
    [AKAUN_CONTOH.mnc, await hashKataLaluan(klMnc), MNC[0].id, AKAUN_CONTOH.syarikat, await hashKataLaluan(klSy), PEMBEKAL[0].id]);
  return {
    keperluan: KEPERLUAN.length, pembekal: PEMBEKAL.length, mnc: MNC.length,
    akaun: [
      { namaPengguna: AKAUN_CONTOH.mnc, kataLaluan: klMnc, untuk: MNC[0].nama, peranan: 'MNC' },
      { namaPengguna: AKAUN_CONTOH.syarikat, kataLaluan: klSy, untuk: PEMBEKAL[0].nama, peranan: 'Syarikat' },
    ],
  };
}
