import { NextResponse } from 'next/server';
import { KUKI, tokenSesi } from '@/lib/sesi';

export async function POST(req: Request) {
  const borang = await req.formData();
  const kl = String(borang.get('kataLaluan') ?? '');
  const token = await tokenSesi();
  const sah = token !== null && kl === process.env.KATA_LALUAN;
  const res = NextResponse.redirect(new URL(sah ? '/' : token ? '/masuk/?ralat=1' : '/masuk/?ralat=2', req.url), 303);
  if (sah) {
    res.cookies.set(KUKI, token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
  }
  return res;
}
