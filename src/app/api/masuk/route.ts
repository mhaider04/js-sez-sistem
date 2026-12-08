import { NextResponse } from 'next/server';
import { KUKI, konfigKuki, tandatangan, type Peranan } from '@/lib/sesi';
import { adaPangkalanData, catatLog, q } from '@/lib/db';
import { semakKataLaluan } from '@/lib/akses';

// Dua cara log masuk:
// 1. Pentadbir BPENJ: nama pengguna kosong atau "pentadbir" + kata laluan sistem (env KATA_LALUAN).
// 2. Akaun MNC / syarikat / pentadbir tambahan yang dicipta pentadbir (jadual akaun).
export async function POST(req: Request) {
  const borang = await req.formData();
  const nama = String(borang.get('namaPengguna') ?? '').trim().toLowerCase();
  const kl = String(borang.get('kataLaluan') ?? '');
  const ke = (laluan: string) => NextResponse.redirect(new URL(laluan, req.url), 303);
  if (!process.env.KATA_LALUAN) return ke('/masuk/?ralat=2');

  let sesi: { u: string; p: Peranan; s: string | null; a: number | null } | null = null;
  if (!nama || nama === 'pentadbir') {
    if (kl === process.env.KATA_LALUAN) sesi = { u: 'pentadbir', p: 'pentadbir', s: null, a: null };
  } else if (adaPangkalanData()) {
    const [ak] = await q<{ id: number; hash: string; peranan: Peranan; syarikat_id: string | null; aktif: boolean }>(
      'SELECT id, hash, peranan, syarikat_id, aktif FROM akaun WHERE nama_pengguna = $1', [nama]);
    if (ak && ak.aktif && (await semakKataLaluan(kl, ak.hash))) {
      sesi = { u: nama, p: ak.peranan, s: ak.syarikat_id, a: ak.id };
      await q('UPDATE akaun SET log_masuk_akhir = now() WHERE id = $1', [ak.id]);
    }
  }
  if (!sesi) return ke('/masuk/?ralat=1');
  if (adaPangkalanData()) await catatLog(sesi.u, sesi.p, 'Log masuk').catch(() => {});

  const token = await tandatangan(sesi);
  const res = ke(sesi.p === 'pentadbir' ? '/' : sesi.p === 'mnc' ? '/keperluan/' : '/profil/');
  res.cookies.set(KUKI, token!, konfigKuki);
  return res;
}
