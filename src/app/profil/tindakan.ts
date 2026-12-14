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

function segar(id?: number) {
  revalidatePath('/profil/');
  revalidatePath('/tender/');
  if (id) revalidatePath(`/profil/${id}/`);
}

export async function daftarProfil(f: FormData) {
  const jenis = f.get('jenis') === 'mnc' ? 'mnc' : 'pks';
  const nama = teks(f, 'nama', 160);
  if (!nama) redirect('/profil/?ralat=nama');
  const [r] = await q<{ id: number }>('INSERT INTO demo_profil (jenis, nama) VALUES ($1, $2) RETURNING id', [jenis, nama]);
  segar();
  redirect(`/profil/${r.id}/?baru=1`);
}

export async function kemasProfil(id: number, f: FormData) {
  const nama = teks(f, 'nama', 160);
  if (!nama) redirect(`/profil/${id}/?ralat=nama`);
  await q(
    `UPDATE demo_profil SET nama = $2, sektor = $3, negeri = $4, lokasi = $5, perihal = $6, produk = $7,
       kapasiti = $8, eksport = $9, keperluan_sijil = $10, keperluan_lain = $11, dikemaskini = now()
     WHERE id = $1`,
    [
      id, nama, teks(f, 'sektor', 80), teks(f, 'negeri', 80), teks(f, 'lokasi', 160), teks(f, 'perihal'),
      teks(f, 'produk'), teks(f, 'kapasiti', 500), f.get('eksport') === 'ya',
      [...senarai(f, 'keperluan_sijil'), ...sijilLain(f)], teks(f, 'keperluan_lain'),
    ],
  );
  segar(id);
  redirect(`/profil/${id}/?simpan=1`);
}

export async function padamProfil(id: number) {
  const fail = await q<{ fail_path: string }>('SELECT fail_path FROM demo_sijil WHERE profil_id = $1 AND fail_path IS NOT NULL', [id]);
  for (const x of fail) await buangFail(x.fail_path).catch(() => {});
  await q('DELETE FROM demo_profil WHERE id = $1', [id]);
  segar();
  redirect('/profil/');
}

export async function tambahSijil(id: number, f: FormData) {
  const jenis = String(f.get('jenis') ?? '') === 'Lain-lain' ? teks(f, 'jenis_lain', 80) : teks(f, 'jenis', 80);
  if (!jenis) redirect(`/profil/${id}/?ralat=sijil#sijil`);
  let fail: { path: string; nama: string } | null = null;
  const dok = f.get('fail');
  if (dok instanceof File && dok.size > 0) {
    if (dok.size > 4 * 1024 * 1024) redirect(`/profil/${id}/?ralat=saiz#sijil`);
    try {
      fail = await simpanFail(`sijil-demo/${id}/${Date.now()}`, dok);
    } catch {
      redirect(`/profil/${id}/?ralat=format#sijil`);
    }
  }
  await q(
    'INSERT INTO demo_sijil (profil_id, jenis, no_sijil, badan, tarikh_luput, fail_path, fail_nama) VALUES ($1,$2,$3,$4,$5,$6,$7)',
    [id, jenis, teks(f, 'no_sijil', 80), teks(f, 'badan', 120), tarikh(f, 'tarikh_luput'), fail?.path ?? null, fail?.nama ?? null],
  );
  await q('UPDATE demo_profil SET dikemaskini = now() WHERE id = $1', [id]);
  segar(id);
  redirect(`/profil/${id}/#sijil`);
}

export async function buangSijil(id: number, sijilId: number) {
  const [x] = await q<{ fail_path: string | null }>('DELETE FROM demo_sijil WHERE id = $1 AND profil_id = $2 RETURNING fail_path', [sijilId, id]);
  if (x?.fail_path) await buangFail(x.fail_path).catch(() => {});
  segar(id);
  redirect(`/profil/${id}/#sijil`);
}

export async function simpanTender(id: number, tenderId: number | null, f: FormData) {
  const tajuk = teks(f, 'tajuk', 200);
  if (!tajuk) redirect(`/profil/${id}/?ralat=tajuk#tender`);
  const nilai = [
    tajuk, teks(f, 'penerangan'), teks(f, 'kuantiti', 200), teks(f, 'lokasi', 200),
    [...senarai(f, 'sijil_wajib'), ...sijilLain(f)], tarikh(f, 'tarikh_tutup'),
    f.get('status') === 'Ditutup' ? 'Ditutup' : 'Dibuka',
  ];
  if (tenderId) {
    await q(
      `UPDATE demo_tender SET tajuk=$3, penerangan=$4, kuantiti=$5, lokasi=$6, sijil_wajib=$7, tarikh_tutup=$8, status=$9, dikemaskini=now()
       WHERE id = $1 AND profil_id = $2`,
      [tenderId, id, ...nilai],
    );
  } else {
    await q(
      'INSERT INTO demo_tender (profil_id, tajuk, penerangan, kuantiti, lokasi, sijil_wajib, tarikh_tutup, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [id, ...nilai],
    );
  }
  await q('UPDATE demo_profil SET dikemaskini = now() WHERE id = $1', [id]);
  segar(id);
  if (tenderId) revalidatePath(`/tender/${tenderId}/`);
  redirect(`/profil/${id}/#tender`);
}

export async function togolTender(id: number, tenderId: number) {
  await q(`UPDATE demo_tender SET status = CASE WHEN status = 'Dibuka' THEN 'Ditutup' ELSE 'Dibuka' END, dikemaskini = now() WHERE id = $1 AND profil_id = $2`, [tenderId, id]);
  segar(id);
  revalidatePath(`/tender/${tenderId}/`);
  redirect(`/profil/${id}/#tender`);
}

export async function padamTender(id: number, tenderId: number) {
  await q('DELETE FROM demo_tender WHERE id = $1 AND profil_id = $2', [tenderId, id]);
  segar(id);
  redirect(`/profil/${id}/#tender`);
}
