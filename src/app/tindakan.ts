'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { catatLog, q } from '@/lib/db';
import { perlu } from '@/lib/akses';
import { KUKI, konfigKuki, tandatangan } from '@/lib/sesi';
import { buangFail, simpanFail } from '@/lib/storan';
import { ASPEK, KAPASITI, KATEGORI, PERINGKAT, SIJIL, TIER, kelasKesediaan } from '@/lib/rujukan';
import { LOKASI } from '@/lib/enjin';
import { DAERAH_JOHOR, KUMPULAN_INDUSTRI, SEKTOR_JSSEZ, ZON_L1 } from '@/lib/master';

const teks = (f: FormData, k: string, max = 500) => {
  const v = String(f.get(k) ?? '').trim().slice(0, max);
  return v || null;
};
const senarai = (f: FormData, k: string, sah: string[]) => [...new Set(f.getAll(k).map(String).filter((x) => sah.includes(x)))];
const tag = (f: FormData, k: string) => [...new Set(String(f.get(k) ?? '').split(/[,;\n]/).map((x) => x.trim()).filter(Boolean))].slice(0, 20).map((x) => x.slice(0, 80));
const tarikh = (f: FormData, k: string) => { const t = teks(f, k, 10); return t && /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null; };
const KUMPULAN = KUMPULAN_INDUSTRI.map(([k]) => k);

/* ---------- Mod demo: pilih peranan ---------- */
export async function pilihPeranan(f: FormData) {
  await perlu();
  const peranan = String(f.get('peranan') ?? '');
  let sesi: { u: string; p: 'pentadbir' | 'mnc' | 'syarikat'; s: string | null; a: null };
  if (peranan === 'pentadbir') sesi = { u: 'Pentadbir (UTM)', p: 'pentadbir', s: null, a: null };
  else {
    const id = teks(f, 'syarikatId', 40);
    const [sy] = id ? await q<{ jenis: string; nama: string }>('SELECT jenis, nama FROM syarikat WHERE id = $1', [id]) : [];
    if (!sy || (peranan === 'mnc') !== (sy.jenis === 'mnc')) redirect('/pilih/?ralat=1');
    sesi = { u: sy.nama, p: sy.jenis === 'mnc' ? 'mnc' : 'syarikat', s: id, a: null };
  }
  (await cookies()).set(KUKI, (await tandatangan(sesi))!, konfigKuki);
  await catatLog(sesi.u, sesi.p, 'Pilih peranan demo').catch(() => {});
  redirect(sesi.p === 'pentadbir' ? '/pentadbir/?tab=sijil' : sesi.p === 'mnc' ? '/keperluan/' : '/profil/');
}

/* ---------- Profil syarikat (pentadbir atau syarikat sendiri) ---------- */
function lokasiKeLajur(nilai: string | null, negeri: string | null) {
  if (nilai?.startsWith('L1:')) { const z = nilai.slice(3); if (ZON_L1.some((x) => x.key === z)) return { lingkaran: 'L1', zon: z, daerah: null as string | null }; }
  if (nilai?.startsWith('L2:')) { const d = nilai.slice(3); if (DAERAH_JOHOR.includes(d)) return { lingkaran: 'L2', zon: null, daerah: d }; }
  const l = negeri === 'Melaka' || negeri === 'Negeri Sembilan' ? 'L3' : negeri === 'Selangor' || negeri === 'Kuala Lumpur' ? 'L4' : negeri === 'Pahang' ? 'L5' : null;
  return { lingkaran: l, zon: null, daerah: null };
}

export async function simpanProfil(f: FormData) {
  const s = await perlu('pentadbir', 'mnc', 'syarikat');
  const id = String(f.get('id') ?? '');
  if (s.p !== 'pentadbir' && s.s !== id) throw new Error('Tiada kebenaran');
  const [asal] = await q<{ jenis: string; nama: string }>('SELECT jenis, nama FROM syarikat WHERE id = $1', [id]);
  if (!asal) throw new Error('Syarikat tidak ditemui');
  const nama = teks(f, 'nama', 200) ?? asal.nama;
  const negeri = teks(f, 'negeri', 60);
  const hubungan = { nama: teks(f, 'hubNama', 120), jawatan: teks(f, 'hubJawatan', 120), emel: teks(f, 'hubEmel', 160), telefon: teks(f, 'hubTelefon', 40) };
  const sektor = SEKTOR_JSSEZ.includes(String(f.get('sektor'))) ? String(f.get('sektor')) : null;

  if (asal.jenis === 'pembekal') {
    const kes = Object.fromEntries(ASPEK.map((a) => [a.k, Math.max(0, Math.min(2, Number(f.get(`kes_${a.k}`) ?? 0)))]));
    const skor = Object.values(kes).reduce((a, b) => a + b, 0);
    const lok = negeri === 'Johor' ? lokasiKeLajur(teks(f, 'lokasi', 40), negeri) : lokasiKeLajur(null, negeri);
    const kapasiti = (KAPASITI as readonly string[]).includes(String(f.get('kapasiti'))) ? String(f.get('kapasiti')) : null;
    const eksport = ['Ya', 'Tidak'].includes(String(f.get('eksport'))) ? String(f.get('eksport')) : null;
    await q(
      `UPDATE syarikat SET nama=$2, negeri=$3, bandar=$4, sektor=$5, kumpulan=$6, kategori=$7, jenis_bahan=$8, produk=$9, proses=$10, saiz=$11,
        jualan=$12, kapasiti=$13, tahun=$14, tier=$15, mesin=$16, tenaga_kerja=$17, pengalaman_membekal=$18, eksport_status=$19, eksport=$20,
        lingkaran=$21, zon=$22, daerah=$23, kesediaan=$24, skor_kesediaan=$25, kelas_kesediaan=$26, hubungan=$27, papar_kepada_mnc=$28,
        dikemaskini=now(), dikemaskini_oleh=$29 WHERE id=$1`,
      [id, nama, negeri, teks(f, 'bandar', 80), sektor, KUMPULAN.includes(String(f.get('kumpulan'))) ? String(f.get('kumpulan')) : null,
        senarai(f, 'kategori', Object.keys(KATEGORI)), teks(f, 'jenisBahan', 20), teks(f, 'produk', 1500), tag(f, 'proses'), teks(f, 'saiz', 20),
        teks(f, 'jualan', 80), kapasiti, teks(f, 'tahun', 40), senarai(f, 'tier', [...TIER]), teks(f, 'mesin', 1000), teks(f, 'tenagaKerja', 200),
        teks(f, 'pengalaman', 1500), eksport, eksport === 'Ya', lok.lingkaran, lok.zon, lok.daerah, JSON.stringify(kes), skor, kelasKesediaan(skor),
        JSON.stringify(hubungan), f.get('papar') === 'on', s.u],
    );
  } else {
    await q(
      `UPDATE syarikat SET nama=$2, negeri=$3, bandar=$4, sektor=$5, asal=$6, zon_jssez=$7, produk=$8, hubungan=$9, dikemaskini=now(), dikemaskini_oleh=$10 WHERE id=$1`,
      [id, nama, negeri, teks(f, 'bandar', 80), sektor, teks(f, 'asal', 80), tag(f, 'zon'), teks(f, 'produk', 1500), JSON.stringify(hubungan), s.u],
    );
  }
  if (s.p === 'pentadbir') {
    const status = teks(f, 'status', 20);
    if (status === 'aktif' || status === 'digantung') await q('UPDATE syarikat SET status=$2 WHERE id=$1', [id, status]);
  }
  await catatLog(s.u, s.p, 'Kemas kini profil', `${nama} (${id})`);
  revalidatePath('/', 'layout');
  redirect(s.p === 'pentadbir' ? `/pentadbir/syarikat/${encodeURIComponent(id)}/?disimpan=1` : '/profil/?disimpan=1');
}

/* ---------- Sijil PKS: muat naik (PKS / pentadbir) dan pengesahan (pentadbir sahaja) ---------- */
async function selaraskanSijil(id: string) {
  // Lajur syarikat.sijil = sijil yang DISAHKAN sahaja (untuk ringkasan); padanan membaca jadual sijil_pks terus.
  await q(`UPDATE syarikat SET sijil = COALESCE((SELECT array_agg(DISTINCT kod) FROM sijil_pks WHERE syarikat_id = $1 AND status = 'disahkan'), '{}') WHERE id = $1`, [id]);
}

export async function tambahSijil(f: FormData) {
  const s = await perlu('pentadbir', 'syarikat');
  const id = String(f.get('id') ?? '');
  if (s.p !== 'pentadbir' && s.s !== id) throw new Error('Tiada kebenaran');
  const kod = String(f.get('kod') ?? '');
  if (!SIJIL[kod]) throw new Error('Jenis sijil tidak sah');
  const fail = f.get('fail');
  let simpan: { path: string; nama: string } | null = null;
  if (fail instanceof File && fail.size > 0) {
    if (fail.size > 5 * 1024 * 1024) redirect(`${s.p === 'pentadbir' ? `/pentadbir/syarikat/${encodeURIComponent(id)}/` : '/profil/'}?ralat=saiz#sijil`);
    simpan = await simpanFail(`sijil/${id}/${kod}-${Date.now()}`, fail);
  }
  await q(`INSERT INTO sijil_pks (syarikat_id, kod, badan, tarikh_luput, fail_path, fail_nama, sumber) VALUES ($1,$2,$3,$4,$5,$6,'platform')`,
    [id, kod, teks(f, 'badan', 120), tarikh(f, 'luput'), simpan?.path ?? null, simpan?.nama ?? null]);
  await catatLog(s.u, s.p, 'Tambah sijil', `${SIJIL[kod]} untuk ${id}${simpan ? ' (fail dimuat naik)' : ''}`);
  revalidatePath('/', 'layout');
  redirect(`${s.p === 'pentadbir' ? `/pentadbir/syarikat/${encodeURIComponent(id)}/` : '/profil/'}?sijil=1#sijil`);
}

export async function buangSijil(f: FormData) {
  const s = await perlu('pentadbir', 'syarikat');
  const sid = Number(f.get('sijilId'));
  const [x] = await q<{ syarikat_id: string; kod: string; fail_path: string | null }>('SELECT syarikat_id, kod, fail_path FROM sijil_pks WHERE id = $1', [sid]);
  if (!x || (s.p !== 'pentadbir' && s.s !== x.syarikat_id)) throw new Error('Tiada kebenaran');
  await q('DELETE FROM sijil_pks WHERE id = $1', [sid]);
  if (x.fail_path) await buangFail(x.fail_path).catch(() => {});
  await selaraskanSijil(x.syarikat_id);
  await catatLog(s.u, s.p, 'Buang sijil', `${SIJIL[x.kod] ?? x.kod} (${x.syarikat_id})`);
  revalidatePath('/', 'layout');
}

export async function semakSijil(f: FormData) {
  const s = await perlu('pentadbir');
  const sid = Number(f.get('sijilId'));
  const status = String(f.get('status'));
  if (!['disahkan', 'ditolak', 'menunggu'].includes(status)) throw new Error('Status tidak sah');
  const [x] = await q<{ syarikat_id: string; kod: string }>(
    `UPDATE sijil_pks SET status=$2, nota=$3, disemak_oleh=$4, tarikh_semak=now() WHERE id=$1 RETURNING syarikat_id, kod`,
    [sid, status, teks(f, 'nota', 500), s.u]);
  if (!x) throw new Error('Sijil tidak ditemui');
  await selaraskanSijil(x.syarikat_id);
  await catatLog(s.u, s.p, `Sijil ${status}`, `${SIJIL[x.kod] ?? x.kod} (${x.syarikat_id})`);
  revalidatePath('/', 'layout');
}

/* ---------- Pentadbir: tambah syarikat baharu ---------- */
export async function tambahSyarikat(f: FormData) {
  const s = await perlu('pentadbir');
  const nama = teks(f, 'nama', 200);
  const jenis = f.get('jenis') === 'mnc' ? 'mnc' : 'pembekal';
  if (!nama) throw new Error('Nama syarikat diperlukan');
  const [{ n }] = await q<{ n: number }>(`SELECT count(*)::int + 1 AS n FROM syarikat WHERE sumber = 'Didaftar pentadbir'`);
  const id = `${jenis === 'mnc' ? 'MNC' : 'PKS'}-B${String(n).padStart(4, '0')}`;
  await q(
    `INSERT INTO syarikat (id, jenis, nama, negeri, bandar, sektor, sumber, papar_kepada_mnc, dikemaskini, dikemaskini_oleh) VALUES ($1,$2,$3,$4,$5,$6,'Didaftar pentadbir',$7, now(), $8)`,
    [id, jenis, nama, teks(f, 'negeri', 60), teks(f, 'bandar', 80), teks(f, 'sektor', 80), jenis === 'pembekal', s.u],
  );
  await catatLog(s.u, s.p, 'Tambah syarikat', `${nama} (${id})`);
  redirect(`/pentadbir/syarikat/${id}/`);
}

/* ---------- Posting keperluan MNC ---------- */
export async function terbitKeperluan(f: FormData) {
  const s = await perlu('mnc', 'pentadbir');
  const syarikatId = s.p === 'mnc' ? s.s : teks(f, 'syarikatId', 40);
  if (!syarikatId) throw new Error('MNC tidak dinyatakan');
  const [m] = await q<{ jenis: string; nama: string }>('SELECT jenis, nama FROM syarikat WHERE id = $1', [syarikatId]);
  if (!m || m.jenis !== 'mnc') throw new Error('MNC tidak ditemui');
  const tajuk = teks(f, 'tajuk', 200);
  const kategori = senarai(f, 'kategori', Object.keys(KATEGORI));
  if (!tajuk || !kategori.length) throw new Error('Tajuk dan sekurang-kurangnya satu kategori diperlukan');
  const [k] = await q<{ id: number }>(
    `INSERT INTO keperluan (syarikat_id, tajuk, produk, keterangan, kategori, jenis_bahan, sijil_wajib, kumpulan_industri, sektor, proses,
       kapasiti_perlu, pengalaman_mnc, lokasi, eksport_perlu, lokasi_penghantaran, kuantiti, tarikh_tutup, dicipta_oleh)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) RETURNING id`,
    [syarikatId, tajuk, teks(f, 'produk', 500), teks(f, 'keterangan', 3000), kategori, senarai(f, 'jenisBahan', ['industri', 'makanan', 'perubatan']),
      senarai(f, 'sijil', Object.keys(SIJIL)), senarai(f, 'kumpulan', KUMPULAN), senarai(f, 'sektor', SEKTOR_JSSEZ), tag(f, 'proses'),
      f.get('kapasitiPerlu') === 'on', f.get('pengalamanMnc') === 'on', senarai(f, 'lokasi', Object.keys(LOKASI)), f.get('eksportPerlu') === 'on',
      teks(f, 'lokasiPenghantaran', 200), teks(f, 'kuantiti', 200), tarikh(f, 'tarikhTutup'), s.u],
  );
  await catatLog(s.u, s.p, 'Terbit posting', `${m.nama}: ${tajuk} (#${k.id})`);
  revalidatePath('/', 'layout');
  redirect(`/keperluan/${k.id}/`);
}

async function keperluanMilik(id: number) {
  const s = await perlu('mnc', 'pentadbir');
  const [k] = await q<{ syarikat_id: string; tajuk: string; status: string }>('SELECT syarikat_id, tajuk, status FROM keperluan WHERE id = $1', [id]);
  if (!k) throw new Error('Posting tidak ditemui');
  if (s.p !== 'pentadbir' && s.s !== k.syarikat_id) throw new Error('Tiada kebenaran');
  return { s, k };
}

export async function togolKeperluan(f: FormData) {
  const id = Number(f.get('id'));
  const { s, k } = await keperluanMilik(id);
  const baru = k.status === 'Dibuka' ? 'Ditutup' : 'Dibuka';
  await q('UPDATE keperluan SET status = $2 WHERE id = $1', [id, baru]);
  await catatLog(s.u, s.p, baru === 'Ditutup' ? 'Tutup posting' : 'Buka semula posting', `${k.tajuk} (#${id})`);
  revalidatePath('/', 'layout');
}

/* ---------- Saluran minat: PKS nyatakan minat, MNC senarai pendek, pentadbir rekod peringkat ---------- */
export async function togolMinat(f: FormData) {
  const s = await perlu('syarikat');
  const id = Number(f.get('id'));
  const [ada] = await q<{ oleh: string }>('SELECT oleh FROM minat WHERE keperluan_id = $1 AND syarikat_id = $2', [id, s.s]);
  if (ada?.oleh === 'pks') await q('DELETE FROM minat WHERE keperluan_id = $1 AND syarikat_id = $2', [id, s.s]);
  else if (!ada) {
    const [k] = await q<{ status: string }>('SELECT status FROM keperluan WHERE id = $1', [id]);
    if (k?.status !== 'Dibuka') throw new Error('Posting telah ditutup');
    await q(`INSERT INTO minat (keperluan_id, syarikat_id, nota, oleh) VALUES ($1,$2,$3,'pks')`, [id, s.s, teks(f, 'nota', 500)]);
  }
  await catatLog(s.u, s.p, ada ? 'Tarik balik minat' : 'Nyatakan minat', `Posting #${id}`);
  revalidatePath('/', 'layout');
}

export async function senaraiPendek(f: FormData) {
  const id = Number(f.get('id'));
  const { s, k } = await keperluanMilik(id);
  const pks = String(f.get('pks') ?? '');
  const [ada] = await q<{ peringkat: string }>('SELECT peringkat FROM minat WHERE keperluan_id = $1 AND syarikat_id = $2', [id, pks]);
  if (ada) {
    if (ada.peringkat === 'Minat dinyatakan') await q(`UPDATE minat SET peringkat = 'Disenarai pendek', dikemaskini = now() WHERE keperluan_id = $1 AND syarikat_id = $2`, [id, pks]);
  } else {
    await q(`INSERT INTO minat (keperluan_id, syarikat_id, nota, oleh, peringkat) VALUES ($1,$2,$3,'mnc','Disenarai pendek')`, [id, pks, teks(f, 'nota', 500)]);
  }
  await catatLog(s.u, s.p, 'Senarai pendek', `${pks} untuk ${k.tajuk} (#${id})`);
  revalidatePath('/', 'layout');
}

export async function responsMinat(f: FormData) {
  const s = await perlu('syarikat');
  const id = Number(f.get('id'));
  const r = String(f.get('respons'));
  if (!['Berminat', 'Perlu maklumat lanjut', 'Tidak berminat'].includes(r)) throw new Error('Respons tidak sah');
  await q('UPDATE minat SET respons = $3, dikemaskini = now() WHERE keperluan_id = $1 AND syarikat_id = $2', [id, s.s, r]);
  await catatLog(s.u, s.p, 'Respons senarai pendek', `${r} (posting #${id})`);
  revalidatePath('/', 'layout');
}

export async function kemasPeringkat(f: FormData) {
  const s = await perlu('pentadbir');
  const id = Number(f.get('id'));
  const pks = String(f.get('pks') ?? '');
  const peringkat = String(f.get('peringkat'));
  if (!(PERINGKAT as readonly string[]).includes(peringkat)) throw new Error('Peringkat tidak sah');
  const nilai = Number(String(f.get('nilai') ?? '').replace(/[^\d.]/g, ''));
  await q(`UPDATE minat SET peringkat = $3, tarikh_kontrak = $4, nilai_rm = $5, dikemaskini = now() WHERE keperluan_id = $1 AND syarikat_id = $2`,
    [id, pks, peringkat, peringkat === 'Kontrak direkodkan' ? tarikh(f, 'tarikh') : null, peringkat === 'Kontrak direkodkan' && nilai > 0 ? nilai : null]);
  await catatLog(s.u, s.p, 'Kemas kini saluran', `${pks} · posting #${id} → ${peringkat}`);
  revalidatePath('/', 'layout');
}
