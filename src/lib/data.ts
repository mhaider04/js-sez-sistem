export type Syarikat = {
  id: string;
  n: string;          // nama
  ng: string;         // negeri
  b: string | null;   // bandar (seperti dalam sumber)
  d: string | null;   // daerah Johor (terbitan)
  z: string | null;   // kunci zon JS-SEZ (L1)
  si?: boolean;       // sektor dipetakan oleh pasukan kajian (inferens), bukan daripada sumber
  l: string;          // lingkaran
  s: string;          // sektor JS-SEZ
  k: string;          // kumpulan industri
  iso: boolean;
  eks: boolean;
  src: string[];
  pk: StatusPks;      // status PKS mengikut direktori sumber (bukan pengesahan kajian)
};

export type StatusPks = 'pks' | 'besar' | 'belum';
export const STATUS_PKS: { key: StatusPks; nama: string }[] = [
  { key: 'pks', nama: 'PKS mengikut sumber' },
  { key: 'besar', nama: 'Syarikat besar mengikut sumber' },
  { key: 'belum', nama: 'Status belum disahkan' },
];

export type Meta = {
  dijana: string;
  failSumber: string;
  jumlahBarisMaster: number;
  luarNegara: number;
  dikecualikan: Record<string, number>;
  jumlahSkop: number;
  sektorRasmi: string[];
  daerahJohor: string[];
  zon: { key: string; label: string }[];
};

export type ZonMeta = { nota: string; zon: { key: string; nama: string; zonRasmi: string[] }[] };

export const LINGKARAN = [
  { key: 'L1', label: 'L1', nama: 'Zon JS-SEZ di Johor', warna: 'var(--color-l1)', hex: '#2c6da8' },
  { key: 'L2', label: 'L2', nama: 'Johor di luar zon', warna: 'var(--color-l2)', hex: '#cf6a3d' },
  { key: 'L3', label: 'L3', nama: 'Melaka dan Negeri Sembilan', warna: 'var(--color-l3)', hex: '#1f9a7d' },
  { key: 'L4', label: 'L4', nama: 'Selangor dan Kuala Lumpur', warna: 'var(--color-l4)', hex: '#c9952a' },
  { key: 'Belum ditentukan', label: 'Johor*', nama: 'Johor, zon belum ditentukan', warna: 'var(--color-lx)', hex: '#a3abb6' },
] as const;

export const NEGERI_LINGKARAN: Record<string, string> = {
  Johor: 'L1 + L2',
  Melaka: 'L3',
  'Negeri Sembilan': 'L3',
  Selangor: 'L4',
  'Kuala Lumpur': 'L4',
};

export const fmt = (n: number) => n.toLocaleString('ms-MY');
export const pct = (a: number, b: number, dp = 1) =>
  b === 0 ? '–' : `${((a / b) * 100).toFixed(dp)}%`;

export function countBy<T>(arr: T[], key: (x: T) => string | null | undefined) {
  const m = new Map<string, number>();
  for (const x of arr) {
    const k = key(x);
    if (k == null) continue;
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

declare global { interface Window { __DATA__?: Record<string, unknown> } }
/** Muat fail data: daripada data terbenam (versi satu fail HTML) atau fetch (versi web). */
export function muatData<T = unknown>(nama: string): Promise<T> {
  const terbenam = typeof window !== 'undefined' ? window.__DATA__?.[nama] : undefined;
  if (terbenam !== undefined) return Promise.resolve(terbenam as T);
  return fetch(`data/${nama}`).then((r) => r.json());
}
