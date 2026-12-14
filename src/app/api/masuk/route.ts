import { NextResponse } from 'next/server';
import { KUKI, konfigKuki, tandatangan } from '@/lib/sesi';

// Mod demo: satu kata laluan sistem (env KATA_LALUAN). Selepas masuk, pengguna memilih peranan di /pilih/.
export async function POST(req: Request) {
  const borang = await req.formData();
  const kl = String(borang.get('kataLaluan') ?? '');
  const ke = (laluan: string) => NextResponse.redirect(new URL(laluan, req.url), 303);
  if (!process.env.KATA_LALUAN) return ke('/masuk/?ralat=2');
  if (kl !== process.env.KATA_LALUAN) return ke('/masuk/?ralat=1');
  const token = await tandatangan({ u: 'Pelawat', p: 'pelawat', s: null, a: null });
  const res = ke('/');
  res.cookies.set(KUKI, token!, konfigKuki);
  return res;
}
