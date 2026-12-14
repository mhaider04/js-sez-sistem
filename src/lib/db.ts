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
  // Portal Rantaian Johor (14 Dis 2026): keupayaan PKS, posting MNC yang lebih lengkap, saluran minat dan sijil yang disahkan.
  `ALTER TABLE syarikat ADD COLUMN IF NOT EXISTS proses TEXT[] NOT NULL DEFAULT '{}'`,
  `ALTER TABLE syarikat ADD COLUMN IF NOT EXISTS mesin TEXT`,
  `ALTER TABLE syarikat ADD COLUMN IF NOT EXISTS tenaga_kerja TEXT`,
  `ALTER TABLE syarikat ADD COLUMN IF NOT EXISTS pengalaman_membekal TEXT`,
  `ALTER TABLE syarikat ADD COLUMN IF NOT EXISTS eksport_status TEXT`,
  `ALTER TABLE keperluan ADD COLUMN IF NOT EXISTS produk TEXT`,
  `ALTER TABLE keperluan ADD COLUMN IF NOT EXISTS kumpulan_industri TEXT[] NOT NULL DEFAULT '{}'`,
  `ALTER TABLE keperluan ADD COLUMN IF NOT EXISTS sektor TEXT[] NOT NULL DEFAULT '{}'`,
  `ALTER TABLE keperluan ADD COLUMN IF NOT EXISTS proses TEXT[] NOT NULL DEFAULT '{}'`,
  `ALTER TABLE keperluan ADD COLUMN IF NOT EXISTS kapasiti_perlu BOOLEAN NOT NULL DEFAULT false`,
  `ALTER TABLE keperluan ADD COLUMN IF NOT EXISTS pengalaman_mnc BOOLEAN NOT NULL DEFAULT false`,
  `ALTER TABLE keperluan ADD COLUMN IF NOT EXISTS lokasi TEXT[] NOT NULL DEFAULT '{}'`,
  `ALTER TABLE keperluan ADD COLUMN IF NOT EXISTS eksport_perlu BOOLEAN NOT NULL DEFAULT false`,
  `ALTER TABLE keperluan ADD COLUMN IF NOT EXISTS lokasi_penghantaran TEXT`,
  `ALTER TABLE minat ADD COLUMN IF NOT EXISTS oleh TEXT NOT NULL DEFAULT 'pks'`,
  `ALTER TABLE minat ADD COLUMN IF NOT EXISTS peringkat TEXT NOT NULL DEFAULT 'Minat dinyatakan'`,
  `ALTER TABLE minat ADD COLUMN IF NOT EXISTS respons TEXT`,
  `ALTER TABLE minat ADD COLUMN IF NOT EXISTS tarikh_kontrak DATE`,
  `ALTER TABLE minat ADD COLUMN IF NOT EXISTS nilai_rm NUMERIC`,
  `ALTER TABLE minat ADD COLUMN IF NOT EXISTS dikemaskini TIMESTAMPTZ`,
  `CREATE TABLE IF NOT EXISTS sijil_pks (
    id SERIAL PRIMARY KEY,
    syarikat_id TEXT NOT NULL REFERENCES syarikat(id) ON DELETE CASCADE,
    kod TEXT NOT NULL,
    badan TEXT,
    tarikh_luput DATE,
    fail_path TEXT, fail_nama TEXT,
    status TEXT NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu','disahkan','ditolak')),
    nota TEXT, disemak_oleh TEXT, tarikh_semak TIMESTAMPTZ,
    sumber TEXT NOT NULL DEFAULT 'platform',
    dicipta TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS sijil_pks_syarikat ON sijil_pks (syarikat_id)`,
  // Data contoh rekaan daripada versi terdahulu tidak digunakan lagi (CLAUDE.md 6.1).
  `DELETE FROM minat WHERE syarikat_id LIKE '%-CONTOH-%' OR keperluan_id IN (SELECT id FROM keperluan WHERE sumber = 'Contoh' OR syarikat_id LIKE '%-CONTOH-%')`,
  `DELETE FROM keperluan WHERE sumber = 'Contoh' OR syarikat_id LIKE '%-CONTOH-%'`,
  `DELETE FROM akaun WHERE syarikat_id LIKE '%-CONTOH-%'`,
  `DELETE FROM syarikat WHERE id LIKE '%-CONTOH-%'`,
];

async function pasangSkema(run: Pelaksana) {
  for (const s of SKEMA) await run(s, []);
}

export async function catatLog(pengguna: string, peranan: string, tindakan: string, butiran = '') {
  await q('INSERT INTO log_tindakan (pengguna, peranan, tindakan, butiran) VALUES ($1,$2,$3,$4)', [pengguna, peranan, tindakan, butiran]);
}
