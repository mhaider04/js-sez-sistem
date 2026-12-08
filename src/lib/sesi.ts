// Token sesi = SHA-256 daripada kata laluan (dari env KATA_LALUAN) + garam tetap.
// Kata laluan tidak disimpan dalam kod; tetapkan KATA_LALUAN dalam Vercel (Environment Variables).
export const KUKI = 'jssez_sesi';

export async function tokenSesi(): Promise<string | null> {
  const kl = process.env.KATA_LALUAN;
  if (!kl) return null;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`jssez-v1:${kl}`));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}
