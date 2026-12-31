'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { q } from '@/lib/db';
import { buangFail, simpanFail } from '@/lib/storan';

// Versi demonstrasi: semua pengguna yang melepasi kata laluan sistem boleh mengemas kini profil.
const teks = (f: FormData, k: string, max = 2000) => {
  const v = String(f.get(k) ?? '').trim().slice(0, max);
  return v || null;
};
const tarikh = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
};
const senarai = (f: FormData, k: string) =>
  [...new Set(f.getAll(k).map((x) => String(x).trim()).filter(Boolean))].slice(0, 30);
const sijilLain = (f: FormData) =>
  String(f.get('sijil_lain') ?? '').split(',').map((s) => s.trim().slice(0, 60)).filter(Boolean);

const PROFIL = '/padanan/profil';
const TENDER = '/padanan/tender';
const MNC = '/padanan/mnc';

function segar(id?: number) {
  revalidatePath(`${PROFIL}/`);
  revalidatePath(`${TENDER}/`);
  revalidatePath(`${MNC}/`);
  if (id) revalidatePath(`${PROFIL}/${id}/`);
}

export async function daftarProfil(f: FormData) {
  const jenis = f.get('jenis') === 'mnc' ? 'mnc' : 'pks';
  const nama = teks(f, 'nama', 160);
  if (!nama) redirect(`${PROFIL}/?ralat=nama#tambah`);
  const [r] = await q<{ id: number }>('INSERT INTO demo_profil (jenis, nama) VALUES ($1, $2) RETURNING id', [jenis, nama]);
  segar();
  redirect(`${PROFIL}/${r.id}/?baru=1`);
}

export async function kemasProfil(id: number, f: FormData) {
  const nama = teks(f, 'nama', 160);
  if (!nama) redirect(`${PROFIL}/${id}/?ralat=nama`);
  const eksport = f.get('eksport') === 'ya' ? true : f.get('eksport') === 'tidak' ? false : null;
  await q(
    `UPDATE demo_profil SET nama = $2, sektor = $3, negeri = $4, lokasi = $5, perihal = $6, produk = $7,
       kapasiti = $8, eksport = $9, keperluan_sijil = $10, keperluan_lain = $11, kategori = $12, saiz = $13, dikemaskini = now()
     WHERE id = $1`,
    [
      id, nama, teks(f, 'sektor', 80), teks(f, 'negeri', 80), teks(f, 'lokasi', 160), teks(f, 'perihal'),
      teks(f, 'produk'), teks(f, 'kapasiti', 500), eksport,
      [...senarai(f, 'keperluan_sijil'), ...sijilLain(f)], teks(f, 'keperluan_lain'), senarai(f, 'kategori'), teks(f, 'saiz', 40),
    ],
  );
  segar(id);
  redirect(`${PROFIL}/${id}/?simpan=1`);
}

export async function padamProfil(id: number) {
  const fail = await q<{ fail_path: string }>('SELECT fail_path FROM demo_sijil WHERE profil_id = $1 AND fail_path IS NOT NULL', [id]);
  for (const x of fail) await buangFail(x.fail_path).catch(() => {});
  await q('DELETE FROM demo_profil WHERE id = $1', [id]);
  segar();
  redirect(`${PROFIL}/`);
}

export async function tambahSijil(id: number, f: FormData) {
  const jenis = String(f.get('jenis') ?? '') === 'Lain-lain' ? teks(f, 'jenis_lain', 80) : teks(f, 'jenis', 80);
  if (!jenis) redirect(`${PROFIL}/${id}/?ralat=sijil#sijil`);
  let fail: { path: string; nama: string } | null = null;
  const dok = f.get('fail');
  if (dok instanceof File && dok.size > 0) {
    if (dok.size > 4 * 1024 * 1024) redirect(`${PROFIL}/${id}/?ralat=saiz#sijil`);
    try {
      fail = await simpanFail(`sijil-demo/${id}/${Date.now()}`, dok);
    } catch {
      redirect(`${PROFIL}/${id}/?ralat=format#sijil`);
    }
  }
  await q(
    'INSERT INTO demo_sijil (profil_id, jenis, no_sijil, badan, tarikh_luput, fail_path, fail_nama) VALUES ($1,$2,$3,$4,$5,$6,$7)',
    [id, jenis, teks(f, 'no_sijil', 80), teks(f, 'badan', 120), tarikh(f, 'tarikh_luput'), fail?.path ?? null, fail?.nama ?? null],
  );
  await q('UPDATE demo_profil SET dikemaskini = now() WHERE id = $1', [id]);
  segar(id);
  redirect(`${PROFIL}/${id}/#sijil`);
}

export async function buangSijil(id: number, sijilId: number) {
  const [x] = await q<{ fail_path: string | null }>('DELETE FROM demo_sijil WHERE id = $1 AND profil_id = $2 RETURNING fail_path', [sijilId, id]);
  if (x?.fail_path) await buangFail(x.fail_path).catch(() => {});
  segar(id);
  redirect(`${PROFIL}/${id}/#sijil`);
}

export async function simpanTender(tenderId: number | null, f: FormData) {
  let id = Number(f.get('mnc'));
  if (tenderId) {
    const [t] = await q<{ profil_id: number }>('SELECT profil_id FROM demo_tender WHERE id = $1', [tenderId]);
    if (!t) redirect(`${TENDER}/`);
    id = t.profil_id;
  }
  const [mnc] = Number.isInteger(id) ? await q<{ id: number }>(`SELECT id FROM demo_profil WHERE id = $1 AND jenis = 'mnc'`, [id]) : [];
  if (!mnc) redirect(`${MNC}/`);
  const tajuk = teks(f, 'tajuk', 200);
  if (!tajuk) redirect(tenderId ? `${TENDER}/${tenderId}/?mnc=${id}&ralat=tajuk` : `${MNC}/?mnc=${id}&ralat=tajuk#buka`);
  const nilai = [
    tajuk, teks(f, 'penerangan'), teks(f, 'kuantiti', 200), teks(f, 'lokasi', 200),
    [...senarai(f, 'sijil_wajib'), ...sijilLain(f)], tarikh(f, 'tarikh_tutup'),
    f.get('status') === 'Ditutup' ? 'Ditutup' : 'Dibuka',
    senarai(f, 'kategori'),
  ];
  let tid = tenderId;
  if (tenderId) {
    await q(
      `UPDATE demo_tender SET tajuk=$2, penerangan=$3, kuantiti=$4, lokasi=$5, sijil_wajib=$6, tarikh_tutup=$7, status=$8, kategori=$9, dikemaskini=now() WHERE id = $1`,
      [tenderId, ...nilai],
    );
  } else {
    const [r] = await q<{ id: number }>(
      'INSERT INTO demo_tender (profil_id, tajuk, penerangan, kuantiti, lokasi, sijil_wajib, tarikh_tutup, status, kategori) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id',
      [id, ...nilai],
    );
    tid = r.id;
  }
  segar(id);
  revalidatePath(`${TENDER}/${tid}/`);
  redirect(`${TENDER}/${tid}/?mnc=${id}&simpan=1`);
}

export async function togolTender(tenderId: number) {
  const [t] = await q<{ profil_id: number }>(
    `UPDATE demo_tender SET status = CASE WHEN status = 'Dibuka' THEN 'Ditutup' ELSE 'Dibuka' END, dikemaskini = now() WHERE id = $1 RETURNING profil_id`,
    [tenderId],
  );
  segar(t?.profil_id);
  revalidatePath(`${TENDER}/${tenderId}/`);
  redirect(t ? `${TENDER}/${tenderId}/?mnc=${t.profil_id}` : `${MNC}/`);
}

export async function padamTender(tenderId: number) {
  const [t] = await q<{ profil_id: number }>('DELETE FROM demo_tender WHERE id = $1 RETURNING profil_id', [tenderId]);
  segar(t?.profil_id);
  redirect(t ? `${MNC}/?mnc=${t.profil_id}&padam=1` : `${MNC}/`);
}

// Pentadbir: buang semua tender contoh demo sekali gus (minat berkaitan ikut terpadam). Tidak dimasukkan semula.
export async function buangTenderContoh() {
  await q('DELETE FROM demo_tender WHERE contoh');
  revalidatePath('/padanan', 'layout');
  redirect(`${TENDER}/`);
}

// Simulasi PKS: nyatakan atau tarik balik minat pada tender yang dibuka.
export async function nyatakanMinat(pksId: number, tenderId: number, f: FormData) {
  const [ok] = await q<{ ok: number }>(
    `SELECT 1 AS ok FROM demo_tender t, demo_profil p WHERE t.id = $1 AND t.status = 'Dibuka' AND p.id = $2 AND p.jenis = 'pks'
       AND (cardinality(t.kategori) = 0 OR t.kategori && p.kategori)`,
    [tenderId, pksId],
  );
  if (ok) {
    await q(
      'INSERT INTO demo_minat (tender_id, pks_id, nota) VALUES ($1,$2,$3) ON CONFLICT (tender_id, pks_id) DO UPDATE SET nota = EXCLUDED.nota',
      [tenderId, pksId, teks(f, 'nota', 1000)],
    );
  }
  revalidatePath('/padanan/pks/');
  revalidatePath(`${MNC}/`);
  revalidatePath(`${TENDER}/`);
  revalidatePath(`${TENDER}/${tenderId}/`);
  redirect(`/padanan/pks/?pks=${pksId}&minat=${ok ? 1 : 0}#t${tenderId}`);
}

export async function tarikMinat(pksId: number, tenderId: number) {
  await q('DELETE FROM demo_minat WHERE tender_id = $1 AND pks_id = $2', [tenderId, pksId]);
  revalidatePath('/padanan/pks/');
  revalidatePath(`${MNC}/`);
  revalidatePath(`${TENDER}/`);
  revalidatePath(`${TENDER}/${tenderId}/`);
  redirect(`/padanan/pks/?pks=${pksId}#t${tenderId}`);
}
