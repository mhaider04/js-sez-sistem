import { sesiSemasa } from '@/lib/akses';
import { q } from '@/lib/db';
import { bacaFail } from '@/lib/storan';

// Fail sijil hanya untuk pentadbir dan PKS pemiliknya.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await sesiSemasa();
  const id = Number((await params).id);
  const [x] = await q<{ syarikat_id: string; fail_path: string | null; fail_nama: string | null }>('SELECT syarikat_id, fail_path, fail_nama FROM sijil_pks WHERE id = $1', [id]);
  if (!s || !x || !x.fail_path || (s.p !== 'pentadbir' && s.s !== x.syarikat_id)) return new Response('Tidak ditemui', { status: 404 });
  const f = await bacaFail(x.fail_path);
  if (!f) return new Response('Fail tidak ditemui', { status: 404 });
  return new Response(f.badan as BodyInit, {
    headers: {
      'Content-Type': f.jenis,
      'Content-Disposition': `inline; filename="${encodeURIComponent(x.fail_nama ?? 'sijil')}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
