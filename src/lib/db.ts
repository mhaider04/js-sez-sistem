import 'server-only';

// Pangkalan data Postgres (Neon melalui Vercel Marketplace).
// Pengeluaran: env DATABASE_URL (atau POSTGRES_URL). Pembangunan/ujian tempatan: env DB_PGLITE=<folder>.
type Baris = Record<string, unknown>;
type Pelaksana = (text: string, params: unknown[]) => Promise<Baris[]>;

// Disimpan pada globalThis supaya semua modul pelayan (halaman, laluan API) berkongsi satu sambungan.
const g = globalThis as unknown as { __jssezDb?: Promise<Pelaksana>; __jssezSkema?: Promise<void> };

async function bina(): Promise<Pelaksana> {
  const lokal = process.env.DB_PGLITE;
  if (lokal) {
    const { PGlite } = await import('@electric-sql/pglite');
    const db = new PGlite(lokal);
    return async (text, params) => (await db.query<Baris>(text, params)).rows;
  }
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error('DB_TIADA');
  const { neon } = await import('@neondatabase/serverless');
  const sql = neon(url);
  return async (text, params) => (await sql.query(text, params)) as Baris[];
}

export const adaPangkalanData = () => Boolean(process.env.DB_PGLITE || process.env.DATABASE_URL || process.env.POSTGRES_URL);

export async function q<T = Baris>(text: string, params: unknown[] = []): Promise<T[]> {
  g.__jssezDb ??= bina();
  const run = await g.__jssezDb;
  g.__jssezSkema ??= pasangSkema(run);
  await g.__jssezSkema;
  return (await run(text, params)) as T[];
}

const SKEMA = [
  `CREATE TABLE IF NOT EXISTS syarikat (
    id TEXT PRIMARY KEY,
    jenis TEXT NOT NULL CHECK (jenis IN ('pembekal','mnc')),
    nama TEXT NOT NULL,
    negeri TEXT, bandar TEXT, daerah TEXT, zon TEXT, lingkaran TEXT,
    sektor TEXT, kumpulan TEXT,
    iso BOOLEAN NOT NULL DEFAULT false, eksport BOOLEAN NOT NULL DEFAULT false,
    sumber TEXT NOT NULL,
    kategori TEXT[] NOT NULL DEFAULT '{}', jenis_bahan TEXT,
    sijil TEXT[] NOT NULL DEFAULT '{}', sijil_teks TEXT,
    produk TEXT, saiz TEXT, jualan TEXT, kapasiti TEXT, tahun TEXT, tier TEXT[] NOT NULL DEFAULT '{}',
    kesediaan JSONB, skor_kesediaan INT, kelas_kesediaan TEXT, persetujuan TEXT,
    asal TEXT, zon_jssez TEXT[] NOT NULL DEFAULT '{}',
    hubungan JSONB NOT NULL DEFAULT '{}',
    papar_kepada_mnc BOOLEAN NOT NULL DEFAULT false,
    tahap_pengesahan INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'aktif',
    dicipta TIMESTAMPTZ NOT NULL DEFAULT now(),
    dikemaskini TIMESTAMPTZ, dikemaskini_oleh TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS syarikat_nama ON syarikat (lower(nama))`,
  `CREATE TABLE IF NOT EXISTS akaun (
    id SERIAL PRIMARY KEY,
    nama_pengguna TEXT NOT NULL UNIQUE,
    hash TEXT NOT NULL,
    peranan TEXT NOT NULL CHECK (peranan IN ('pentadbir','mnc','syarikat')),
    syarikat_id TEXT REFERENCES syarikat(id),
    aktif BOOLEAN NOT NULL DEFAULT true,
    dicipta TIMESTAMPTZ NOT NULL DEFAULT now(),
    log_masuk_akhir TIMESTAMPTZ
  )`,
  `CREATE TABLE IF NOT EXISTS keperluan (
    id SERIAL PRIMARY KEY,
    syarikat_id TEXT NOT NULL REFERENCES syarikat(id),
    tajuk TEXT NOT NULL,
    keterangan TEXT,
    kategori TEXT[] NOT NULL,
    jenis_bahan TEXT[] NOT NULL DEFAULT '{}',
    sijil_wajib TEXT[] NOT NULL DEFAULT '{}',
    kuantiti TEXT, tarikh_tutup DATE,
    sumber TEXT NOT NULL DEFAULT 'platform',
    status TEXT NOT NULL DEFAULT 'Dibuka' CHECK (status IN ('Dibuka','Ditutup')),
    dicipta TIMESTAMPTZ NOT NULL DEFAULT now(),
    dicipta_oleh TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS minat (
    keperluan_id INT NOT NULL REFERENCES keperluan(id) ON DELETE CASCADE,
    syarikat_id TEXT NOT NULL REFERENCES syarikat(id),
    nota TEXT,
    dicipta TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (keperluan_id, syarikat_id)
  )`,
  `CREATE TABLE IF NOT EXISTS log_tindakan (
    id SERIAL PRIMARY KEY,
    masa TIMESTAMPTZ NOT NULL DEFAULT now(),
    pengguna TEXT NOT NULL, peranan TEXT NOT NULL,
    tindakan TEXT NOT NULL, butiran TEXT
  )`,
];

async function pasangSkema(run: Pelaksana) {
  for (const s of SKEMA) await run(s, []);
}

export async function catatLog(pengguna: string, peranan: string, tindakan: string, butiran = '') {
  await q('INSERT INTO log_tindakan (pengguna, peranan, tindakan, butiran) VALUES ($1,$2,$3,$4)', [pengguna, peranan, tindakan, butiran]);
}
