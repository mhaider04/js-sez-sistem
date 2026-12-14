import 'server-only';
import meta from '../../public/data/meta.json';
import syarikat from '../../public/data/syarikat.json';

// Ringkasan Master List (Objektif 1). Semua angka dikira daripada data yang dijana skrip build_data.py.
type R = { id: string; n: string; ng: string; d: string | null; z: string | null; l: string; s: string; k: string; iso: boolean; eks: boolean };
const rekod = syarikat as R[];

export const META = meta;
export const SEKTOR_JSSEZ: string[] = meta.sektorRasmi;
export const ZON_L1: { key: string; label: string }[] = meta.zon;
export const DAERAH_JOHOR: string[] = meta.daerahJohor;

const kira = (f: (r: R) => string) => {
  const m = new Map<string, number>();
  for (const r of rekod) m.set(f(r), (m.get(f(r)) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

export const KUMPULAN_INDUSTRI = kira((r) => r.k).filter(([k]) => k && k !== 'Belum dipetakan');
export const IKUT_SEKTOR = kira((r) => r.s);
export const IKUT_NEGERI = kira((r) => r.ng);
export const JUMLAH = rekod.length;
export const JOHOR = rekod.filter((r) => r.ng === 'Johor').length;

// Kumpulan industri bagi setiap sektor (untuk direktori laman utama).
export function kumpulanIkutSektor() {
  const m = new Map<string, Map<string, number>>();
  for (const r of rekod) {
    if (!m.has(r.s)) m.set(r.s, new Map());
    const g = m.get(r.s)!;
    g.set(r.k, (g.get(r.k) ?? 0) + 1);
  }
  return m;
}
