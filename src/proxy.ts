import { NextResponse, type NextRequest } from 'next/server';
import { KUKI, sahkan } from '@/lib/sesi';

// Semua halaman dan fail data memerlukan kata laluan sistem (mod demo).
// Kebenaran ikut peranan (MNC / PKS / pentadbir) disemak dalam setiap halaman dan tindakan pelayan.
export async function proxy(req: NextRequest) {
  const sesi = await sahkan(req.cookies.get(KUKI)?.value);
  if (sesi) return NextResponse.next();
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/data/') || pathname.startsWith('/api/') || pathname.endsWith('.mjs')) return new NextResponse('Perlu log masuk', { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = '/masuk/';
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!masuk|api/masuk|_next/static|_next/image|favicon.ico|fonts/).*)'],
};
