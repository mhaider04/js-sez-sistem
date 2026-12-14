import 'server-only';

// Pangkalan data demo profil PKS/MNC (Neon Postgres melalui integrasi Vercel).
// Pengeluaran: env DATABASE_URL (atau POSTGRES_URL). Ujian tempatan: env DB_PGLITE=<folder>.
type Baris = Record<string, unknown>;
type Pelaksana = (text: string, params: unknown[]) => Promise<Baris[]>;

const g = globalThis as unknown as { __demoDb?: Promise<Pelaksana>; __demoSkema?: Promise<void> };

async function bina(): Promise<Pelaksana> {
  const lokal = process.env.DB_PGLITE;
  if (lokal) {
    const { PGlite } = await import('@electric-sql/pglite');
    const db = new PGlite(lokal);
    return async (text, params) => (await db.query<Baris>(text, params)).rows;
  }
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error('Pangkalan data belum dikonfigurasi (DATABASE_URL).');
  const { neon } = await import('@neondatabase/serverless');
  const sql = neon(url);
  return async (text, params) => (await sql.query(text, params)) as Baris[];
}

export async function q<T = Baris>(text: string, params: unknown[] = []): Promise<T[]> {
  g.__demoDb ??= bina();
  const run = await g.__demoDb;
  g.__demoSkema ??= (async () => {
    for (const s of SKEMA) await run(s, []);
  })();
  await g.__demoSkema;
  return (await run(text, params)) as T[];
}

// Jadual berawalan demo_ supaya tidak bercampur dengan jadual lain dalam pangkalan yang sama.
const SKEMA = [
  `CREATE TABLE IF NOT EXISTS demo_profil (
    id SERIAL PRIMARY KEY,
    jenis TEXT NOT NULL CHECK (jenis IN ('pks','mnc')),
    nama TEXT NOT NULL,
    sektor TEXT, negeri TEXT, lokasi TEXT,
    perihal TEXT, produk TEXT, kapasiti TEXT,
    eksport BOOLEAN NOT NULL DEFAULT false,
    keperluan_sijil TEXT[] NOT NULL DEFAULT '{}',
    keperluan_lain TEXT,
    dicipta TIMESTAMPTZ NOT NULL DEFAULT now(),
    dikemaskini TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS demo_sijil (
    id SERIAL PRIMARY KEY,
    profil_id INT NOT NULL REFERENCES demo_profil(id) ON DELETE CASCADE,
    jenis TEXT NOT NULL,
    no_sijil TEXT, badan TEXT, tarikh_luput DATE,
    fail_path TEXT, fail_nama TEXT,
    dicipta TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS demo_sijil_profil ON demo_sijil (profil_id)`,
  `CREATE TABLE IF NOT EXISTS demo_tender (
    id SERIAL PRIMARY KEY,
    profil_id INT NOT NULL REFERENCES demo_profil(id) ON DELETE CASCADE,
    tajuk TEXT NOT NULL,
    penerangan TEXT, kuantiti TEXT, lokasi TEXT,
    sijil_wajib TEXT[] NOT NULL DEFAULT '{}',
    tarikh_tutup DATE,
    status TEXT NOT NULL DEFAULT 'Dibuka' CHECK (status IN ('Dibuka','Ditutup')),
    dicipta TIMESTAMPTZ NOT NULL DEFAULT now(),
    dikemaskini TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS demo_tender_profil ON demo_tender (profil_id)`,
];
