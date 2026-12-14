import 'server-only';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Storan fail sijil PKS. Pengeluaran: Vercel Blob (env BLOB_READ_WRITE_TOKEN), akses peribadi;
// fail dihidangkan melalui /api/sijil/[id] selepas semakan sesi. Tempatan: folder env STORAN_LOKAL.
const AKSES = (process.env.BLOB_AKSES === 'public' ? 'public' : 'private') as 'public' | 'private';
const lokal = () => process.env.STORAN_LOKAL;

export const adaStoran = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || lokal());

const JENIS = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];

export async function simpanFail(awalan: string, fail: File): Promise<{ path: string; nama: string } | null> {
  if (!JENIS.includes(fail.type)) throw new Error('Format fail mesti PDF, PNG, JPG atau WEBP');
  const sambungan = fail.type === 'application/pdf' ? 'pdf' : fail.type.split('/')[1];
  const nama = fail.name.slice(0, 120);
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob');
    const b = await put(`${awalan}.${sambungan}`, fail, { access: AKSES, addRandomSuffix: true, contentType: fail.type });
    return { path: b.pathname, nama };
  }
  const dir = lokal();
  if (!dir) return null; // storan belum disediakan: rekod sijil disimpan tanpa fail
  const p = `${awalan}.${sambungan}`;
  await mkdir(path.join(/*turbopackIgnore: true*/ dir, path.dirname(p)), { recursive: true });
  await writeFile(path.join(/*turbopackIgnore: true*/ dir, p), Buffer.from(await fail.arrayBuffer()));
  return { path: p, nama };
}

export async function bacaFail(p: string): Promise<{ badan: ReadableStream | Buffer; jenis: string } | null> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { get } = await import('@vercel/blob');
    const r = await get(p, { access: AKSES });
    if (!r || !r.stream) return null;
    return { badan: r.stream, jenis: r.blob.contentType ?? 'application/octet-stream' };
  }
  const dir = lokal();
  if (!dir) return null;
  const jenis = p.endsWith('.pdf') ? 'application/pdf' : `image/${p.split('.').pop()}`;
  return { badan: await readFile(path.join(/*turbopackIgnore: true*/ dir, p)), jenis };
}

export async function buangFail(p: string) {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { del } = await import('@vercel/blob');
    await del(p);
    return;
  }
  const dir = lokal();
  if (dir) await rm(path.join(/*turbopackIgnore: true*/ dir, p), { force: true });
}
