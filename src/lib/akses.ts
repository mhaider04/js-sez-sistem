import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { KUKI, sahkan, type Peranan, type Sesi } from './sesi';

export async function sesiSemasa(): Promise<Sesi | null> {
  return sahkan((await cookies()).get(KUKI)?.value);
}

// Untuk halaman dan tindakan pelayan: pastikan peranan dibenarkan.
export async function perlu(...peranan: Peranan[]): Promise<Sesi> {
  const s = await sesiSemasa();
  if (!s) redirect('/masuk/');
  if (peranan.length && !peranan.includes(s.p)) redirect('/pilih/');
  return s;
}

// Kata laluan: PBKDF2-SHA256, 210,000 lelaran, garam rawak 16 bait.
const ITER = 210_000;
const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
const unhex = (h: string) => Uint8Array.from((h.match(/../g) ?? []).map((x) => parseInt(x, 16)));

async function terbit(kl: string, garam: Uint8Array, iter: number) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(kl), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: garam as BufferSource, iterations: iter }, k, 256));
}

export async function hashKataLaluan(kl: string) {
  const garam = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITER}$${hex(garam)}$${await terbit(kl, garam, ITER)}`;
}

export async function semakKataLaluan(kl: string, simpan: string) {
  const [, it, g, h] = simpan.split('$');
  if (!it || !g || !h) return false;
  const calon = await terbit(kl, unhex(g), Number(it));
  let beza = calon.length ^ h.length;
  for (let i = 0; i < Math.min(calon.length, h.length); i++) beza |= calon.charCodeAt(i) ^ h.charCodeAt(i);
  return beza === 0;
}

export function janaKataLaluan(n = 12) {
  const abjad = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => abjad[b % abjad.length]).join('');
}
