import { q } from '@/lib/db';
import { bacaFail } from '@/lib/storan';

// Fail sijil dihidangkan melalui pelayan (stor Blob peribadi). Laluan ini dilindungi kata laluan oleh proxy.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return new Response('Tidak ditemui', { status: 404 });
  const [x] = await q<{ fail_path: string | null; fail_nama: string | null }>('SELECT fail_path, fail_nama FROM demo_sijil WHERE id = $1', [id]);
  if (!x?.fail_path) return new Response('Tidak ditemui', { status: 404 });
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
