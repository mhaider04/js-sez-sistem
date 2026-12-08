import { NextResponse } from 'next/server';
import { KUKI } from '@/lib/sesi';

export async function GET(req: Request) {
  const res = NextResponse.redirect(new URL('/masuk/', req.url), 303);
  res.cookies.delete(KUKI);
  return res;
}
