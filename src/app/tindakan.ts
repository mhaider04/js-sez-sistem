'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { catatLog, q } from '@/lib/db';
import { hashKataLaluan, janaKataLaluan, perlu, semakKataLaluan } from '@/lib/akses';
import { importRekodAsal } from '@/lib/benih';
import { buangContoh, muatContoh } from '@/lib/contoh';
import { ASPEK, KATEGORI, SIJIL, kelasKesediaan } from '@/lib/rujukan';

const teks = (f: FormData, k: string, max = 500) => {
  const v = String(f.get(k) ?? '').trim().slice(0, max);
  return v || null;
};
const senarai = (f: FormData, k: string, sah: string[]) => f.getAll(k).map(String).filter((x) => sah.includes(x));

/* ---------- Pentadbir: import rekod sedia ada ---------- */
export async function importRekod() {
  const s = await perlu('pentadbir');
  const n = await importRekodAsal();
  await catatLog(s.u, s.p, 'Import rekod sedia ada', `${n} syarikat dalam pangkalan data`);
  revalidatePath('/pentadbir/');
}

/* ---------- Pentadbir: data contoh untuk demonstrasi padanan ---------- */
export type HasilContoh = { ok: boolean; mesej: string; akaun?: { namaPengguna: string; kataLaluan: string; untuk: string; peranan: string }[] };
export async function muatkanContoh(_: HasilContoh | null, f: FormData): Promise<HasilContoh> {
  const s = await perlu('pentadbir');
  if (f.get('buang') === '1') {
    await buangContoh();
    await catatLog(s.u, s.p, 'Buang data contoh', '');
    revalidatePath('/', 'layout');
    return { ok: true, mesej: 'Semua data contoh telah dibuang.' };
  }
  const r = await muatContoh();
  await catatLog(s.u, s.p, 'Muat data contoh', `${r.keperluan} keperluan, ${r.mnc} MNC, ${r.pembekal} pembekal, 2 akaun contoh`);
  revalidatePath('/', 'layout');
  return { ok: true, mesej: `${r.keperluan} keperluan contoh, ${r.mnc} MNC contoh dan ${r.pembekal} pembekal contoh dimuatkan. Kata laluan akaun contoh dipaparkan sekali sahaja.`, akaun: r.akaun };
}

/* ---------- Profil syarikat (pentadbir atau syarikat sendiri) ---------- */
export async function simpanProfil(f: FormData) {
  const s = await perlu();
  const id = String(f.get('id') ?? '');
  if (s.p !== 'pentadbir' && s.s !== id) throw new Error('Tiada kebenaran');
  const [asal] = await q<{ jenis: string; nama: string }>('SELECT jenis, nama FROM syarikat WHERE id = $1', [id]);
  if (!asal) throw new Error('Syarikat tidak ditemui');
  const nama = teks(f, 'nama', 200) ?? asal.nama;
  const hubungan = { nama: teks(f, 'hubNama', 120), jawatan: teks(f, 'hubJawatan', 120), emel: teks(f, 'hubEmel', 160), telefon: teks(f, 'hubTelefon', 40) };

  if (asal.jenis === 'pembekal') {
    const kes = Object.fromEntries(ASPEK.map((a) => [a.k, Math.max(0, Math.min(2, Number(f.get(`kes_${a.k}`) ?? 0)))]));
    const skor = Object.values(kes).reduce((a, b) => a + b, 0);
    const sijil = senarai(f, 'sijil', Object.keys(SIJIL));
    await q(
      `UPDATE syarikat SET nama=$2, negeri=$3, bandar=$4, sektor=$5, kategori=$6, jenis_bahan=$7, produk=$8, saiz=$9, jualan=$10, kapasiti=$11,
        tahun=$12, tier=$13, sijil=$14, sijil_teks=$15, iso=$16, kesediaan=$17, skor_kesediaan=$18, kelas_kesediaan=$19, hubungan=$20,
        papar_kepada_mnc=$21, dikemaskini=now(), dikemaskini_oleh=$22 WHERE id=$1`,
      [id, nama, teks(f, 'negeri', 60), teks(f, 'bandar', 80), teks(f, 'sektor', 80), senarai(f, 'kategori', Object.keys(KATEGORI)),
        teks(f, 'jenisBahan', 20), teks(f, 'produk', 1500), teks(f, 'saiz', 20), teks(f, 'jualan', 80), teks(f, 'kapasiti', 20), teks(f, 'tahun', 40),
        f.getAll('tier').map(String).slice(0, 5), sijil, teks(f, 'sijilTeks', 500), sijil.includes('ISO9001'), JSON.stringify(kes), skor,
        kelasKesediaan(skor), JSON.stringify(hubungan), f.get('papar') === 'on', s.u],
    );
  } else {
    await q(
      `UPDATE syarikat SET nama=$2, negeri=$3, bandar=$4, sektor=$5, asal=$6, zon_jssez=$7, produk=$8, hubungan=$9, dikemaskini=now(), dikemaskini_oleh=$10 WHERE id=$1`,
      [id, nama, teks(f, 'negeri', 60), teks(f, 'bandar', 80), teks(f, 'sektor', 80), teks(f, 'asal', 80),
        (teks(f, 'zon', 300) ?? '').split(',').map((x) => x.trim()).filter(Boolean), teks(f, 'produk', 1500), JSON.stringify(hubungan), s.u],
    );
  }
  if (s.p === 'pentadbir') {
    const tahap = Number(f.get('tahap'));
    if ([0, 1, 2].includes(tahap)) await q('UPDATE syarikat SET tahap_pengesahan=$2 WHERE id=$1', [id, tahap]);
    const status = teks(f, 'status', 20);
    if (status === 'aktif' || status === 'digantung') await q('UPDATE syarikat SET status=$2 WHERE id=$1', [id, status]);
  }
  await catatLog(s.u, s.p, 'Kemas kini profil', `${nama} (${id})`);
  revalidatePath('/', 'layout');
  redirect(s.p === 'pentadbir' ? `/pentadbir/syarikat/${encodeURIComponent(id)}/?disimpan=1` : '/profil/?disimpan=1');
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
    `INSERT INTO syarikat (id, jenis, nama, negeri, bandar, sektor, sumber, dikemaskini, dikemaskini_oleh) VALUES ($1,$2,$3,$4,$5,$6,'Didaftar pentadbir', now(), $7)`,
    [id, jenis, nama, teks(f, 'negeri', 60), teks(f, 'bandar', 80), teks(f, 'sektor', 80), s.u],
  );
  await catatLog(s.u, s.p, 'Tambah syarikat', `${nama} (${id})`);
  redirect(`/pentadbir/syarikat/${id}/`);
}

/* ---------- Pentadbir: akaun ---------- */
export type HasilAkaun = { ok: boolean; mesej: string; namaPengguna?: string; kataLaluan?: string };

export async function ciptaAkaun(_: HasilAkaun | null, f: FormData): Promise<HasilAkaun> {
  const s = await perlu('pentadbir');
  const nama = String(f.get('namaPengguna') ?? '').trim().toLowerCase();
  const syarikatId = teks(f, 'syarikatId', 40);
  if (!/^[a-z0-9._-]{3,40}$/.test(nama) || nama === 'pentadbir') return { ok: false, mesej: 'Nama pengguna mesti 3–40 aksara (huruf kecil, nombor, titik, sengkang) dan bukan "pentadbir".' };
  let peranan = 'pentadbir';
  if (syarikatId) {
    const [sy] = await q<{ jenis: string }>('SELECT jenis FROM syarikat WHERE id = $1', [syarikatId]);
    if (!sy) return { ok: false, mesej: 'Syarikat tidak ditemui.' };
    peranan = sy.jenis === 'mnc' ? 'mnc' : 'syarikat';
  }
  const [ada] = await q('SELECT 1 FROM akaun WHERE nama_pengguna = $1', [nama]);
  if (ada) return { ok: false, mesej: 'Nama pengguna sudah digunakan.' };
  const kl = janaKataLaluan();
  await q('INSERT INTO akaun (nama_pengguna, hash, peranan, syarikat_id) VALUES ($1,$2,$3,$4)', [nama, await hashKataLaluan(kl), peranan, syarikatId]);
  await catatLog(s.u, s.p, 'Cipta akaun', `${nama} (${peranan}${syarikatId ? `, ${syarikatId}` : ''})`);
  revalidatePath('/pentadbir/', 'layout');
  return { ok: true, mesej: 'Akaun dicipta. Berikan butiran ini kepada pengguna secara peribadi; kata laluan tidak akan dipaparkan lagi.', namaPengguna: nama, kataLaluan: kl };
}

export async function setSemulaKataLaluan(_: HasilAkaun | null, f: FormData): Promise<HasilAkaun> {
  const s = await perlu('pentadbir');
  const id = Number(f.get('akaunId'));
  const [ak] = await q<{ nama_pengguna: string }>('SELECT nama_pengguna FROM akaun WHERE id = $1', [id]);
  if (!ak) return { ok: false, mesej: 'Akaun tidak ditemui.' };
  const kl = janaKataLaluan();
  await q('UPDATE akaun SET hash = $2 WHERE id = $1', [id, await hashKataLaluan(kl)]);
  await catatLog(s.u, s.p, 'Set semula kata laluan', ak.nama_pengguna);
  return { ok: true, mesej: 'Kata laluan baharu (dipaparkan sekali sahaja):', namaPengguna: ak.nama_pengguna, kataLaluan: kl };
}

export async function togolAkaun(f: FormData) {
  const s = await perlu('pentadbir');
  const id = Number(f.get('akaunId'));
  const [ak] = await q<{ nama_pengguna: string; aktif: boolean }>('UPDATE akaun SET aktif = NOT aktif WHERE id = $1 RETURNING nama_pengguna, aktif', [id]);
  if (ak) await catatLog(s.u, s.p, ak.aktif ? 'Aktifkan akaun' : 'Nyahaktifkan akaun', ak.nama_pengguna);
  revalidatePath('/pentadbir/', 'layout');
}

/* ---------- Pengguna: tukar kata laluan sendiri ---------- */
export async function tukarKataLaluan(_: HasilAkaun | null, f: FormData): Promise<HasilAkaun> {
  const s = await perlu('mnc', 'syarikat', 'pentadbir');
  if (!s.a) return { ok: false, mesej: 'Kata laluan pentadbir bersama ditukar melalui tetapan Vercel (KATA_LALUAN).' };
  const lama = String(f.get('lama') ?? ''), baru = String(f.get('baru') ?? ''), ulang = String(f.get('ulang') ?? '');
  if (baru.length < 10) return { ok: false, mesej: 'Kata laluan baharu mesti sekurang-kurangnya 10 aksara.' };
  if (baru !== ulang) return { ok: false, mesej: 'Pengesahan kata laluan tidak sama.' };
  const [ak] = await q<{ hash: string }>('SELECT hash FROM akaun WHERE id = $1', [s.a]);
  if (!ak || !(await semakKataLaluan(lama, ak.hash))) return { ok: false, mesej: 'Kata laluan semasa tidak tepat.' };
  await q('UPDATE akaun SET hash = $2 WHERE id = $1', [s.a, await hashKataLaluan(baru)]);
  await catatLog(s.u, s.p, 'Tukar kata laluan');
  return { ok: true, mesej: 'Kata laluan telah ditukar.' };
}

/* ---------- Keperluan MNC (FR-06) ---------- */
export async function terbitKeperluan(f: FormData) {
  const s = await perlu('mnc', 'pentadbir');
  const syarikatId = s.p === 'mnc' ? s.s : teks(f, 'syarikatId', 40);
  if (!syarikatId) throw new Error('MNC tidak dinyatakan');
  const [m] = await q<{ jenis: string; nama: string }>('SELECT jenis, nama FROM syarikat WHERE id = $1', [syarikatId]);
  if (!m || m.jenis !== 'mnc') throw new Error('MNC tidak ditemui');
  const tajuk = teks(f, 'tajuk', 200);
  const kategori = senarai(f, 'kategori', Object.keys(KATEGORI));
  if (!tajuk || !kategori.length) throw new Error('Tajuk dan sekurang-kurangnya satu kategori diperlukan');
  const tarikh = teks(f, 'tarikhTutup', 10);
  const [k] = await q<{ id: number }>(
    `INSERT INTO keperluan (syarikat_id, tajuk, keterangan, kategori, jenis_bahan, sijil_wajib, kuantiti, tarikh_tutup, dicipta_oleh)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
    [syarikatId, tajuk, teks(f, 'keterangan', 3000), kategori, senarai(f, 'jenisBahan', ['industri', 'makanan', 'perubatan']),
      senarai(f, 'sijil', Object.keys(SIJIL)), teks(f, 'kuantiti', 200), tarikh && /^\d{4}-\d{2}-\d{2}$/.test(tarikh) ? tarikh : null, s.u],
  );
  await catatLog(s.u, s.p, 'Terbit keperluan', `${m.nama}: ${tajuk} (#${k.id})`);
  revalidatePath('/keperluan/', 'layout');
  redirect(`/keperluan/${k.id}/`);
}

async function keperluanMilik(id: number) {
  const s = await perlu();
  const [k] = await q<{ syarikat_id: string; tajuk: string; status: string }>('SELECT syarikat_id, tajuk, status FROM keperluan WHERE id = $1', [id]);
  if (!k) throw new Error('Keperluan tidak ditemui');
  if (s.p !== 'pentadbir' && !(s.p === 'mnc' && s.s === k.syarikat_id)) throw new Error('Tiada kebenaran');
  return { s, k };
}

export async function togolKeperluan(f: FormData) {
  const id = Number(f.get('id'));
  const { s, k } = await keperluanMilik(id);
  const baru = k.status === 'Dibuka' ? 'Ditutup' : 'Dibuka';
  await q('UPDATE keperluan SET status = $2 WHERE id = $1', [id, baru]);
  await catatLog(s.u, s.p, baru === 'Ditutup' ? 'Tutup keperluan' : 'Buka semula keperluan', `${k.tajuk} (#${id})`);
  revalidatePath('/keperluan/', 'layout');
}

export async function togolMinat(f: FormData) {
  const s = await perlu('syarikat');
  const id = Number(f.get('id'));
  if (!s.s) throw new Error('Akaun tidak dipautkan kepada syarikat');
  const [ada] = await q('SELECT 1 FROM minat WHERE keperluan_id = $1 AND syarikat_id = $2', [id, s.s]);
  if (ada) await q('DELETE FROM minat WHERE keperluan_id = $1 AND syarikat_id = $2', [id, s.s]);
  else {
    const [k] = await q<{ status: string }>('SELECT status FROM keperluan WHERE id = $1', [id]);
    if (k?.status !== 'Dibuka') throw new Error('Keperluan telah ditutup');
    await q('INSERT INTO minat (keperluan_id, syarikat_id, nota) VALUES ($1,$2,$3)', [id, s.s, teks(f, 'nota', 500)]);
  }
  await catatLog(s.u, s.p, ada ? 'Tarik balik minat' : 'Nyatakan minat', `Keperluan #${id}`);
  revalidatePath(`/keperluan/${id}/`);
}

