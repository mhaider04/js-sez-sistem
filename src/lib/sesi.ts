// Sesi log masuk: kuki ditandatangani HMAC-SHA256. Rahsia diterbitkan daripada env SESI_RAHSIA,
// atau KATA_LALUAN jika SESI_RAHSIA tidak ditetapkan. Fail ini juga dipakai oleh proxy (tiada import pelayan).
export const KUKI = 'jssez_sesi';
// pelawat: sudah masukkan kata laluan sistem tetapi belum memilih peranan demo.
export type Peranan = 'pelawat' | 'pentadbir' | 'mnc' | 'syarikat';
// u: label paparan, p: peranan, s: id syarikat (mnc/syarikat), a: tidak digunakan dalam mod demo (null)
export type Sesi = { u: string; p: Peranan; s: string | null; a: number | null; exp: number };

const enc = new TextEncoder();
const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function kunci() {
  const r = process.env.SESI_RAHSIA || process.env.KATA_LALUAN;
  if (!r) return null;
  return crypto.subtle.importKey('raw', enc.encode(`jssez-sesi-v2:${r}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function tandatangan(sesi: Omit<Sesi, 'exp'>, hari = 7): Promise<string | null> {
  const k = await kunci();
  if (!k) return null;
  const isi = b64u(enc.encode(JSON.stringify({ ...sesi, exp: Date.now() + hari * 864e5 })));
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(isi)));
  return `${isi}.${b64u(sig)}`;
}

export async function sahkan(token: string | undefined): Promise<Sesi | null> {
  if (!token) return null;
  const [isi, sig] = token.split('.');
  if (!isi || !sig) return null;
  const k = await kunci();
  if (!k) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', k, unb64u(sig), enc.encode(isi));
    if (!ok) return null;
    const s = JSON.parse(new TextDecoder().decode(unb64u(isi))) as Sesi;
    return s.exp > Date.now() ? s : null;
  } catch {
    return null;
  }
}

export const konfigKuki = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/', maxAge: 60 * 60 * 24 * 7 };
