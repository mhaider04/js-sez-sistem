import { NextResponse, type NextRequest } from 'next/server';
import { KUKI, sahkan } from '@/lib/sesi';

// Semua halaman dan fail data memerlukan sesi yang sah.
// Halaman Padanan (prototaip dengan data soal selidik) dan /pentadbir hanya untuk pentadbir.
const KHAS_PENTADBIR = ['/padanan', '/padanan-app.html', '/pentadbir'];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const sesi = await sahkan(req.cookies.get(KUKI)?.value);
  const fail = pathname.startsWith('/data/') || pathname.endsWith('.html') || pathname.endsWith('.mjs');
  if (!sesi) {
    if (fail) return new NextResponse('Perlu log masuk', { status: 401 });
    const url = req.nextUrl.clone();
    url.pathname = '/masuk/';
    url.search = '';
    return NextResponse.redirect(url);
  }
  if (sesi.p !== 'pentadbir' && KHAS_PENTADBIR.some((p) => pathname.startsWith(p))) {
    if (fail) return new NextResponse('Tiada kebenaran', { status: 403 });
    const url = req.nextUrl.clone();
    url.pathname = '/keperluan/';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!masuk|api/masuk|_next/static|_next/image|favicon.ico|fonts/).*)'],
};
