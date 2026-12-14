import type { Metadata } from 'next';
import Link from 'next/link';
import { perlu } from '@/lib/akses';
import { adaPangkalanData, q } from '@/lib/db';
import { importRekod, togolAkaun } from '@/app/tindakan';
import { CiptaAkaun, DataContoh, SetSemula } from '@/components/BorangAkaun';
import { adaContoh } from '@/lib/contoh';
import { NEGERI } from '@/lib/rujukan';
import { Avatar, Ikon, KepalaHalaman, Kpi, Notis, Pil, TAHAP, cls, masaMs, nadaKelas } from '@/components/ui';

export const metadata: Metadata = { title: 'Pendaftaran Syarikat · Sistem Rantaian Bekalan JS-SEZ' };
export const dynamic = 'force-dynamic';

const SAIZ_HALAMAN = 50;
type Cari = { tab?: string; cari?: string; jenis?: string; negeri?: string; sektor?: string; sumber?: string; akaun?: string; profil?: string; hal?: string };

function TiadaPangkalanData() {
  return (
    <><KepalaHalaman tajuk="Pendaftaran Syarikat" /><main className={cls.halaman}>
      <div><Notis nada="amaran">Pangkalan data belum disambungkan. Tetapkan <code>DATABASE_URL</code> (Neon Postgres melalui Vercel Marketplace) dan deploy semula.</Notis></div>
    </main></>
  );
}

export default async function Pentadbir({ searchParams }: { searchParams: Promise<Cari> }) {
  await perlu('pentadbir');
  if (!adaPangkalanData()) return <TiadaPangkalanData />;
  const c = await searchParams;
  const tab = c.tab === 'akaun' || c.tab === 'log' ? c.tab : 'syarikat';

  const [kpi] = await q<{ jumlah: number; pembekal: number; mnc: number; berakaun: number; dikemaskini: number; keperluan: number }>(`
    SELECT count(*)::int AS jumlah, count(*) FILTER (WHERE jenis='pembekal')::int AS pembekal, count(*) FILTER (WHERE jenis='mnc')::int AS mnc,
      (SELECT count(DISTINCT syarikat_id)::int FROM akaun WHERE syarikat_id IS NOT NULL AND aktif) AS berakaun,
      count(*) FILTER (WHERE dikemaskini IS NOT NULL)::int AS dikemaskini,
      (SELECT count(*)::int FROM keperluan WHERE status='Dibuka') AS keperluan
    FROM syarikat`);

  const contoh = kpi.jumlah > 0 ? await adaContoh() : 0;
  const Tab = ({ k, l, ikon }: { k: string; l: string; ikon: string }) => (
    <Link href={`/pentadbir/?tab=${k}`} aria-current={tab === k ? 'page' : undefined}
      className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13.5px] font-semibold transition ${tab === k ? 'bg-white text-navy shadow-kad ring-1 ring-line' : 'text-ink-2 hover:text-ink'}`}><Ikon n={ikon} saiz={16} />{l}</Link>
  );

  return (
    <>
      <KepalaHalaman
        kecil="Pentadbir BPENJ"
        tajuk="Pendaftaran Syarikat"
        keterangan="Rekod syarikat yang berdaftar dengan pentadbir BPENJ, akaun pengguna dan log tindakan."
        tindakan={kpi.jumlah > 0 && <Link href="/pentadbir/syarikat/baru/" className={cls.terang}><Ikon n="tambah" saiz={16} />Tambah syarikat baharu</Link>}
      />
      <main className={cls.halaman}>
        {kpi.jumlah === 0 ? (
          <div className={`${cls.kad} max-w-2xl`}>
            <span className="grid size-11 place-items-center rounded-xl bg-[#eaf2fe] text-biru"><Ikon n="bangunan" /></span>
            <h2 className={`${cls.h2} mt-3`}>Pangkalan data masih kosong</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-2">Import rekod sedia ada sebagai syarikat berdaftar: 5,359 calon pembekal daripada Master List (profil asas), 45 profil pembekal soal selidik dan 20 MNC beserta keperluan umum mereka. Maklumat peribadi responden tidak diimport.</p>
            <form action={importRekod} className="mt-4"><button className={cls.utama}>Import rekod sedia ada</button></form>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              <Kpi nilai={kpi.jumlah.toLocaleString('ms-MY')} label="syarikat berdaftar" ikon={<Ikon n="bangunan" />} nada="navy" />
              <Kpi nilai={kpi.pembekal.toLocaleString('ms-MY')} label="pembekal tempatan" ikon={<Ikon n="kilang" />} nada="biru" />
              <Kpi nilai={kpi.mnc.toLocaleString('ms-MY')} label="MNC" ikon={<Ikon n="globe" />} nada="teal" />
              <Kpi nilai={kpi.berakaun.toLocaleString('ms-MY')} label="syarikat dengan akaun aktif" ikon={<Ikon n="pengguna" />} nada="ungu" />
              <Kpi nilai={kpi.dikemaskini.toLocaleString('ms-MY')} label="profil dikemas kini dalam sistem" ikon={<Ikon n="sunting" />} nada="amber" />
              <Kpi nilai={kpi.keperluan.toLocaleString('ms-MY')} label="keperluan MNC dibuka" ikon={<Ikon n="dokumen" />} nada="hijau" />
            </div>

            <section className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-[#e1d3fb] bg-gradient-to-r from-[#f7f2ff] to-white p-4 shadow-kad sm:p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f3ecff] text-[#6b3fc4]"><Ikon n="kilat" /></span>
              <div className="min-w-0 flex-1 basis-[320px]">
                <h2 className="flex flex-wrap items-center gap-2 text-[15px] font-bold text-navy">Data contoh untuk demonstrasi padanan {contoh > 0 && <Pil nada="contoh">{contoh} keperluan contoh aktif</Pil>}</h2>
                <p className={cls.bantuan}>3 MNC rekaan, 6 pembekal rekaan dan 8 keperluan perolehan, serta akaun <span className="font-mono">contoh-mnc</span> dan <span className="font-mono">contoh-syarikat</span> untuk mencuba sistem. Semua rekod bertanda <b>Contoh</b> dan boleh dibuang dengan satu klik.</p>
              </div>
              <DataContoh ada={contoh} />
            </section>

            <nav className="mt-5 inline-flex gap-1 rounded-xl bg-[#e9eef6] p-1"><Tab k="syarikat" l="Syarikat" ikon="bangunan" /><Tab k="akaun" l="Akaun pengguna" ikon="pengguna" /><Tab k="log" l="Log tindakan" ikon="log" /></nav>
            <div className="mt-4">
              {tab === 'syarikat' && <SenaraiSyarikat c={c} />}
              {tab === 'akaun' && <SenaraiAkaun />}
              {tab === 'log' && <Log />}
            </div>
          </>
        )}
      </main>
    </>
  );
}

async function SenaraiSyarikat({ c }: { c: Cari }) {
  const syarat: string[] = [];
  const p: unknown[] = [];
  const tambah = (s: string, v: unknown) => { p.push(v); syarat.push(s.replace('?', `$${p.length}`)); };
  if (c.cari) tambah(`(lower(nama) LIKE ? OR lower(coalesce(bandar,'')) LIKE $${p.length + 1} OR lower(id) LIKE $${p.length + 1})`, `%${c.cari.toLowerCase()}%`);
  if (c.jenis === 'pembekal' || c.jenis === 'mnc') tambah('jenis = ?', c.jenis);
  if (c.negeri) tambah('negeri = ?', c.negeri);
  if (c.sektor) tambah('sektor = ?', c.sektor);
  if (c.sumber) tambah('sumber = ?', c.sumber);
  if (c.akaun === 'ada') syarat.push('EXISTS (SELECT 1 FROM akaun a WHERE a.syarikat_id = s.id)');
  if (c.akaun === 'tiada') syarat.push('NOT EXISTS (SELECT 1 FROM akaun a WHERE a.syarikat_id = s.id)');
  if (c.profil === 'dikemaskini') syarat.push('dikemaskini IS NOT NULL');
  if (c.profil === 'berkategori') syarat.push("cardinality(kategori) > 0");
  const where = syarat.length ? `WHERE ${syarat.join(' AND ')}` : '';
  const hal = Math.max(0, Number(c.hal ?? 0) || 0);

  const [[{ n }], baris, sektor] = await Promise.all([
    q<{ n: number }>(`SELECT count(*)::int AS n FROM syarikat s ${where}`, p),
    q<{ id: string; nama: string; jenis: string; negeri: string | null; bandar: string | null; sektor: string | null; sumber: string; kategori: string[];
      kelas_kesediaan: string | null; tahap_pengesahan: number; status: string; akaun: number; dikemaskini: string | null }>(
      `SELECT id, nama, jenis, negeri, bandar, sektor, sumber, kategori, kelas_kesediaan, tahap_pengesahan, status, dikemaskini,
        (SELECT count(*)::int FROM akaun a WHERE a.syarikat_id = s.id) AS akaun
       FROM syarikat s ${where} ORDER BY (dikemaskini IS NULL), (sumber = 'Master List'), lower(nama) LIMIT ${SAIZ_HALAMAN} OFFSET ${hal * SAIZ_HALAMAN}`, p),
    q<{ sektor: string }>(`SELECT DISTINCT sektor FROM syarikat WHERE sektor IS NOT NULL ORDER BY sektor`),
  ]);
  const bilHal = Math.max(1, Math.ceil(n / SAIZ_HALAMAN));
  const url = (h: number) => `/pentadbir/?${new URLSearchParams({ ...Object.fromEntries(Object.entries(c).filter(([, v]) => v)), hal: String(h) })}`;

  return (
    <div className="space-y-3">
      <form className={`${cls.kad} grid gap-2.5 !p-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4`} method="get">
        <input name="cari" defaultValue={c.cari ?? ''} placeholder="Cari nama, bandar atau ID…" aria-label="Cari syarikat" className={`${cls.input} sm:col-span-2 md:col-span-3 xl:col-span-2`} />
        <select name="jenis" defaultValue={c.jenis ?? ''} aria-label="Jenis" className={cls.input}><option value="">Semua jenis</option><option value="pembekal">Pembekal tempatan</option><option value="mnc">MNC</option></select>
        <select name="negeri" defaultValue={c.negeri ?? ''} aria-label="Negeri" className={cls.input}><option value="">Semua negeri</option>{NEGERI.map((x) => <option key={x}>{x}</option>)}</select>
        <select name="sektor" defaultValue={c.sektor ?? ''} aria-label="Sektor" className={cls.input}><option value="">Semua sektor</option>{sektor.map((x) => <option key={x.sektor}>{x.sektor}</option>)}</select>
        <select name="sumber" defaultValue={c.sumber ?? ''} aria-label="Sumber rekod" className={cls.input}><option value="">Semua sumber</option><option>Master List</option><option>Soal selidik</option><option>Didaftar pentadbir</option><option>Contoh</option></select>
        <select name="akaun" defaultValue={c.akaun ?? ''} aria-label="Akaun" className={cls.input}><option value="">Akaun: semua</option><option value="ada">Ada akaun</option><option value="tiada">Tiada akaun</option></select>
        <select name="profil" defaultValue={c.profil ?? ''} aria-label="Profil" className={cls.input}><option value="">Profil: semua</option><option value="berkategori">Ada kategori bekalan</option><option value="dikemaskini">Dikemas kini dalam sistem</option></select>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 md:col-span-3 xl:col-span-4">
          <button className={cls.utama}>Tapis</button>
          <Link href="/pentadbir/" className={cls.butang}>Kosongkan</Link>
          <span className="tnum ml-auto text-[13px] text-ink-2">{n.toLocaleString('ms-MY')} syarikat</span>
        </div>
      </form>

      <div className={cls.jadual}>
        <table className="w-full">
          <thead className="border-b border-line bg-[#f8fafd]"><tr><th className={cls.th}>Syarikat</th><th className={cls.th}>Lokasi</th><th className={cls.th}>Sektor</th><th className={cls.th}>Sumber</th><th className={cls.th}>Profil</th><th className={cls.th}>Akaun</th></tr></thead>
          <tbody>
            {baris.map((r) => (
              <tr key={r.id} className="border-t border-line transition hover:bg-[#f8fafd]">
                <td className={cls.td}>
                  <div className="flex items-center gap-3">
                    <Avatar nama={r.nama} saiz={34} />
                    <div className="min-w-0">
                      <Link href={`/pentadbir/syarikat/${encodeURIComponent(r.id)}/`} className="line-clamp-2 font-semibold text-navy hover:text-biru">{r.nama}</Link>
                      <div className="tnum truncate text-[11.5px] text-ink-3">{r.id} · {r.jenis === 'mnc' ? 'MNC' : 'Pembekal'}{r.status === 'digantung' ? ' · DIGANTUNG' : ''}</div>
                    </div>
                  </div>
                </td>
                <td className={cls.td}>{r.bandar ?? ''}{r.bandar && r.negeri ? ', ' : ''}{r.negeri ?? <span className="text-ink-2">–</span>}</td>
                <td className={cls.td}>{r.sektor ?? '–'}</td>
                <td className={cls.td}><Pil nada={r.sumber === 'Contoh' ? 'contoh' : r.sumber === 'Soal selidik' ? 'info' : r.sumber === 'Didaftar pentadbir' ? 'jenama' : 'neutral'}>{r.sumber}</Pil></td>
                <td className={cls.td}>
                  {r.kelas_kesediaan && <Pil nada={nadaKelas(r.kelas_kesediaan)}>{r.kelas_kesediaan}</Pil>}
                  {r.tahap_pengesahan > 0 && <Pil nada="info">{TAHAP[r.tahap_pengesahan]}</Pil>}
                  {r.kategori.length > 0 && <span className="text-[11px] text-ink-2">{r.kategori.length} kategori</span>}
                  {r.dikemaskini && <div className="text-[11px] text-ink-2">Dikemas kini {new Date(r.dikemaskini).toLocaleDateString('ms-MY')}</div>}
                </td>
                <td className={cls.td}>{r.akaun ? <Pil nada="ok">{r.akaun} akaun</Pil> : <span className="text-ink-2">–</span>}</td>
              </tr>
            ))}
            {!baris.length && <tr><td colSpan={6} className="p-6 text-center text-[13px] text-ink-2">Tiada syarikat sepadan dengan tapisan ini.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-[13px]">
        {hal > 0 ? <Link href={url(hal - 1)} className={cls.butang}>‹ Sebelumnya</Link> : <span />}
        <span className="tnum text-ink-2">Halaman {hal + 1} / {bilHal}</span>
        {hal < bilHal - 1 ? <Link href={url(hal + 1)} className={cls.butang}>Seterusnya ›</Link> : <span />}
      </div>
    </div>
  );
}

async function SenaraiAkaun() {
  const akaun = await q<{ id: number; nama_pengguna: string; peranan: string; aktif: boolean; syarikat_id: string | null; nama: string | null; log_masuk_akhir: string | null; dicipta: string }>(
    `SELECT a.id, a.nama_pengguna, a.peranan, a.aktif, a.syarikat_id, s.nama, a.log_masuk_akhir, a.dicipta
     FROM akaun a LEFT JOIN syarikat s ON s.id = a.syarikat_id ORDER BY a.dicipta DESC`);
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className={cls.jadual}>
        <table className="w-full">
          <thead className="border-b border-line bg-[#f8fafd]"><tr><th className={cls.th}>Nama pengguna</th><th className={cls.th}>Peranan</th><th className={cls.th}>Syarikat</th><th className={cls.th}>Log masuk terakhir</th><th className={cls.th}>Tindakan</th></tr></thead>
          <tbody>
            {akaun.map((a) => (
              <tr key={a.id} className="border-t border-line">
                <td className={`${cls.td} whitespace-nowrap`}><span className="font-mono">{a.nama_pengguna}</span>{!a.aktif && <> <Pil nada="bahaya">tidak aktif</Pil></>}</td>
                <td className={cls.td}>{a.peranan === 'mnc' ? 'MNC' : a.peranan === 'syarikat' ? 'Syarikat' : 'Pentadbir'}</td>
                <td className={cls.td}>{a.syarikat_id ? <Link className={cls.pautan} href={`/pentadbir/syarikat/${encodeURIComponent(a.syarikat_id)}/`}>{a.nama}</Link> : '–'}</td>
                <td className={`${cls.td} tnum whitespace-nowrap`}>{masaMs(a.log_masuk_akhir)}</td>
                <td className={cls.td}>
                  <div className="flex flex-wrap items-start gap-1.5">
                  <form action={togolAkaun}><input type="hidden" name="akaunId" value={a.id} /><button className={`${cls.butang} whitespace-nowrap`}>{a.aktif ? 'Nyahaktifkan' : 'Aktifkan'}</button></form>
                  <SetSemula akaunId={a.id} />
                  </div>
                </td>
              </tr>
            ))}
            {!akaun.length && <tr><td colSpan={5} className="p-6 text-center text-[13px] text-ink-2">Belum ada akaun. Cipta akaun MNC atau syarikat dari halaman profil syarikat.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className={cls.kad}>
        <h2 className={cls.h2}>Akaun pentadbir tambahan</h2>
        <p className={`${cls.bantuan} mt-1 mb-3`}>Untuk pegawai BPENJ yang memerlukan log masuk sendiri. Akaun MNC dan syarikat dicipta dari halaman profil setiap syarikat.</p>
        <CiptaAkaun syarikatId={null} cadangan="" />
      </div>
    </div>
  );
}

async function Log() {
  const log = await q<{ id: number; masa: string; pengguna: string; peranan: string; tindakan: string; butiran: string | null }>(
    'SELECT * FROM log_tindakan ORDER BY masa DESC LIMIT 300');
  return (
    <div className={cls.jadual}>
      <table className="w-full">
        <thead className="border-b border-line bg-[#f8fafd]"><tr><th className={cls.th}>Masa</th><th className={cls.th}>Pengguna</th><th className={cls.th}>Tindakan</th><th className={cls.th}>Butiran</th></tr></thead>
        <tbody>
          {log.map((l) => (
            <tr key={l.id} className="border-t border-line">
              <td className={`${cls.td} whitespace-nowrap`}>{masaMs(l.masa)}</td>
              <td className={cls.td}><span className="font-mono">{l.pengguna}</span> <span className="text-[11px] text-ink-2">({l.peranan})</span></td>
              <td className={cls.td}>{l.tindakan}</td>
              <td className={cls.td}>{l.butiran}</td>
            </tr>
          ))}
          {!log.length && <tr><td colSpan={4} className="p-6 text-center text-[13px] text-ink-2">Belum ada tindakan direkodkan.</td></tr>}
        </tbody>
      </table>
      <p className="border-t border-line px-3 py-2 text-[12px] text-ink-2">300 rekod terkini. Log disimpan dalam pangkalan data dan tidak boleh disunting melalui sistem (NFR-06).</p>
    </div>
  );
}

