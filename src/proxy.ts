import { NextResponse, type NextRequest } from 'next/server';
import { KUKI, tokenSesi } from '@/lib/sesi';

// Semua halaman dan fail data (termasuk public/data dan padanan-app.html) memerlukan sesi yang sah.
export async function proxy(req: NextRequest) {
  const jangka = await tokenSesi();
  if (jangka && req.cookies.get(KUKI)?.value === jangka) return NextResponse.next();
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/data/') || pathname.endsWith('.html') || pathname.endsWith('.mjs')) {
    return new NextResponse('Perlu log masuk', { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = '/masuk/';
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!masuk|api/masuk|_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png).*)'],
};
