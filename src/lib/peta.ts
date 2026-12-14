import { fmt } from './data';

export type Pilihan =
  | { jenis: 'malaysia' }
  | { jenis: 'negeri'; nama: string }
  | { jenis: 'daerah'; nama: string }
  | { jenis: 'zon'; key: string }
  | { jenis: 'johor-belum' };

export type ModWarna = 'bilangan' | 'lingkaran';


// Ramp jujukan teal-laut (light -> dark); 0 = tiada rekod
export const RAMP = ['#d6ecea', '#a6d6d1', '#69b8b3', '#2f9592', '#13706f', '#0b4a57'];
export const KELAS_NEGERI = [1, 200, 500, 1000, 2000];
export const KELAS_DAERAH = [1, 50, 100, 250, 500];
export const TIADA = '#e6eaef';

export const legendKelas = (kelas: number[]) =>
  kelas.map((k, i) => ({
    warna: [RAMP[0], RAMP[1], RAMP[2], RAMP[4], RAMP[5]][i],
    label: i === kelas.length - 1 ? `≥ ${fmt(k)}` : `${fmt(k)}–${fmt(kelas[i + 1] - 1)}`,
  }));

