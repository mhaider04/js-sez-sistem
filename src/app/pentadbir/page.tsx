import type { Metadata } from 'next';
import Link from 'next/link';
import { perlu } from '@/lib/akses';
import { adaPangkalanData, q } from '@/lib/db';
import { kemasPeringkat } from '@/app/tindakan';
import { pastikanBenih } from '@/lib/benih';
import { NEGERI, PERINGKAT, SIJIL, label } from '@/lib/rujukan';
import { BorangSemak, StatusSijil, type BarisSijil } from '@/components/PanelSijil';
import { Avatar, Ikon, KepalaHalaman, Kpi, Notis, Pil, cls, masaMs, nadaKelas, tarikhMs } from '@/components/ui';

export const metadata: Metadata = { title: 'Pentadbir · Portal Rantaian Johor' };
export const dynamic = 'force-dynamic';

const SAIZ_HALAMAN = 50;
type Cari = { tab?: string; cari?: string; jenis?: string; negeri?: string; sektor?: string; sumber?: string; profil?: string; hal?: string; status?: string };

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
  await pastikanBenih();
  const tab = c.tab === 'sijil' || c.tab === 'saluran' || c.tab === 'log' ? c.tab : 'syarikat';

  const [kpi] = await q<{ jumlah: number; pks: number; mnc: number; menunggu: number; disahkan: number; keperluan: number; kontrak: number }>(`
    SELECT count(*)::int AS jumlah,
      count(*) FILTER (WHERE jenis='pembekal' AND sumber <> 'Master List')::int AS pks, count(*) FILTER (WHERE jenis='mnc')::int AS mnc,
      (SELECT count(*)::int FROM sijil_pks WHERE status='menunggu') AS menunggu,
      (SELECT count(*)::int FROM sijil_pks WHERE status='disahkan') AS disahkan,
      (SELECT count(*)::int FROM keperluan WHERE status='Dibuka') AS keperluan,
      (SELECT count(*)::int FROM minat WHERE peringkat='Kontrak direkodkan') AS kontrak
    FROM syarikat`);
  const Tab = ({ k, l, ikon }: { k: string; l: string; ikon: string }) => (
    <Link href={`/pentadbir/?tab=${k}`} aria-current={tab === k ? 'page' : undefined}
      className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13.5px] font-semibold transition ${tab === k ? 'bg-white text-navy shadow-kad ring-1 ring-line' : 'text-ink-2 hover:text-ink'}`}><Ikon n={ikon} saiz={16} />{l}</Link>
  );

  return (
    <>
      <KepalaHalaman
        kecil="Paparan pentadbir (UTM)"
        tajuk="Pentadbiran platform"
        keterangan="Pengesahan sijil PKS, saluran minat hingga kontrak direkodkan, rekod syarikat dan log tindakan."
        tindakan={<Link href="/pentadbir/syarikat/baru/" className={cls.terang}><Ikon n="tambah" saiz={16} />Tambah syarikat baharu</Link>}
      />
      <main className={cls.halaman}>
        <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              <Kpi nilai={kpi.pks.toLocaleString('ms-MY')} label="PKS dalam platform" ikon={<Ikon n="kilang" />} nada="biru" />
              <Kpi nilai={kpi.mnc.toLocaleString('ms-MY')} label="MNC dalam platform" ikon={<Ikon n="globe" />} nada="teal" />
              <Kpi nilai={kpi.menunggu.toLocaleString('ms-MY')} label="sijil menunggu pengesahan" ikon={<Ikon n="perisai" />} nada="amber" />
              <Kpi nilai={kpi.disahkan.toLocaleString('ms-MY')} label="sijil disahkan" ikon={<Ikon n="perisai" />} nada="hijau" />
              <Kpi nilai={kpi.keperluan.toLocaleString('ms-MY')} label="posting MNC dibuka" ikon={<Ikon n="dokumen" />} nada="navy" />
              <Kpi nilai={kpi.kontrak.toLocaleString('ms-MY')} label="kontrak direkodkan" ikon={<Ikon n="sasaran" />} nada="ungu" />
            </div>

            <nav className="mt-5 inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-[#e9eef6] p-1"><Tab k="sijil" l="Pengesahan sijil" ikon="perisai" /><Tab k="saluran" l="Saluran minat" ikon="sasaran" /><Tab k="syarikat" l="Syarikat" ikon="bangunan" /><Tab k="log" l="Log tindakan" ikon="log" /></nav>
            <div className="mt-4">
              {tab === 'syarikat' && <SenaraiSyarikat c={c} />}
              {tab === 'sijil' && <Sijil status={c.status} />}
              {tab === 'saluran' && <Saluran />}
              {tab === 'log' && <Log />}
            </div>
        </>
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
  if (c.profil === 'dikemaskini') syarat.push('dikemaskini IS NOT NULL');
  if (c.profil === 'berkategori') syarat.push("cardinality(kategori) > 0");
  const where = syarat.length ? `WHERE ${syarat.join(' AND ')}` : '';
  const hal = Math.max(0, Number(c.hal ?? 0) || 0);

  const [[{ n }], baris, sektor] = await Promise.all([
    q<{ n: number }>(`SELECT count(*)::int AS n FROM syarikat s ${where}`, p),
    q<{ id: string; nama: string; jenis: string; negeri: string | null; bandar: string | null; sektor: string | null; sumber: string; kategori: string[];
      kelas_kesediaan: string | null; status: string; sijil: number; dikemaskini: string | null }>(
      `SELECT id, nama, jenis, negeri, bandar, sektor, sumber, kategori, kelas_kesediaan, status, dikemaskini,
        (SELECT count(*)::int FROM sijil_pks x WHERE x.syarikat_id = s.id AND x.status = 'disahkan') AS sijil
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
        <select name="sumber" defaultValue={c.sumber ?? ''} aria-label="Sumber rekod" className={cls.input}><option value="">Semua sumber</option><option>Master List</option><option>Soal selidik</option><option>Didaftar pentadbir</option></select>
        <select name="profil" defaultValue={c.profil ?? ''} aria-label="Profil" className={cls.input}><option value="">Profil: semua</option><option value="berkategori">Ada kategori bekalan</option><option value="dikemaskini">Dikemas kini dalam sistem</option></select>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 md:col-span-3 xl:col-span-4">
          <button className={cls.utama}>Tapis</button>
          <Link href="/pentadbir/" className={cls.butang}>Kosongkan</Link>
          <span className="tnum ml-auto text-[13px] text-ink-2">{n.toLocaleString('ms-MY')} syarikat</span>
        </div>
      </form>

      <div className={cls.jadual}>
        <table className="w-full">
          <thead className="border-b border-line bg-[#f8fafd]"><tr><th className={cls.th}>Syarikat</th><th className={cls.th}>Lokasi</th><th className={cls.th}>Sektor</th><th className={cls.th}>Sumber</th><th className={cls.th}>Profil</th><th className={cls.th}>Sijil disahkan</th></tr></thead>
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
                <td className={cls.td}><Pil nada={r.sumber === 'Soal selidik' ? 'info' : r.sumber === 'Didaftar pentadbir' ? 'jenama' : 'neutral'}>{r.sumber}</Pil></td>
                <td className={cls.td}>
                  {r.kelas_kesediaan && <Pil nada={nadaKelas(r.kelas_kesediaan)}>{r.kelas_kesediaan}</Pil>}
                  {r.kategori.length > 0 && <span className="text-[11px] text-ink-2">{r.kategori.length} kategori</span>}
                  {r.dikemaskini && <div className="text-[11px] text-ink-2">Dikemas kini {new Date(r.dikemaskini).toLocaleDateString('ms-MY')}</div>}
                </td>
                <td className={cls.td}>{r.sijil ? <Pil nada="ok">{r.sijil}</Pil> : <span className="text-ink-2">–</span>}</td>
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

async function Sijil({ status }: { status?: string }) {
  const st = status === 'disahkan' || status === 'ditolak' || status === 'semua' ? status : 'menunggu';
  const rows = await q<BarisSijil & { nama: string }>(
    `SELECT x.*, s.nama FROM sijil_pks x JOIN syarikat s ON s.id = x.syarikat_id ${st === 'semua' ? '' : 'WHERE x.status = $1'} ORDER BY x.dicipta DESC, s.nama LIMIT 300`,
    st === 'semua' ? [] : [st]);
  const Pautan = ({ k, l }: { k: string; l: string }) => <Link href={`/pentadbir/?tab=sijil&status=${k}`} className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold ${st === k ? 'bg-navy text-white' : 'text-ink-2 hover:text-ink'}`}>{l}</Link>;
  return (
    <div className="space-y-3">
      <div className={`${cls.kad} flex flex-wrap items-center gap-2 !p-3`}>
        <Pautan k="menunggu" l="Menunggu" /><Pautan k="disahkan" l="Disahkan" /><Pautan k="ditolak" l="Ditolak" /><Pautan k="semua" l="Semua" />
        <span className="ml-auto pr-1 text-[12.5px] text-ink-2">Hanya sijil yang disahkan dikira sebagai keperluan wajib dalam padanan.</span>
      </div>
      <div className={cls.jadual}>
        <table className="w-full">
          <thead className="border-b border-line bg-[#f8fafd]"><tr><th className={cls.th}>Syarikat</th><th className={cls.th}>Sijil</th><th className={cls.th}>Butiran</th><th className={cls.th}>Status</th><th className={cls.th}>Tindakan</th></tr></thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id} className="border-t border-line">
                <td className={cls.td}><Link className="font-semibold text-navy hover:text-biru" href={`/pentadbir/syarikat/${encodeURIComponent(x.syarikat_id)}/#sijil`}>{x.nama}</Link><div className="text-[11.5px] text-ink-3">{x.syarikat_id}</div></td>
                <td className={cls.td}><b>{label(SIJIL, x.kod)}</b><div className="text-[11.5px] text-ink-2">{x.sumber === 'Soal selidik' ? 'Diisytiharkan dalam soal selidik' : `Dimuat naik ${tarikhMs(x.dicipta)}`}</div></td>
                <td className={cls.td}>
                  <div className="text-[12.5px]">{x.badan ?? 'Badan tidak dinyatakan'}</div>
                  <div className="text-[12px] text-ink-2">{x.tarikh_luput ? `Luput ${tarikhMs(x.tarikh_luput)}` : 'Tarikh luput tidak dinyatakan'}</div>
                  {x.fail_path ? <a className={`${cls.pautan} text-[12.5px]`} href={`/api/sijil/${x.id}`} target="_blank" rel="noopener">Lihat fail</a> : <span className="text-[12px] text-ink-3">Tiada fail</span>}
                </td>
                <td className={cls.td}><StatusSijil x={x} />{x.disemak_oleh && <div className="text-[11px] text-ink-2">{x.disemak_oleh} · {tarikhMs(x.tarikh_semak)}</div>}</td>
                <td className={cls.td}><BorangSemak x={x} /></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="p-6 text-center text-[13px] text-ink-2">Tiada sijil dalam senarai ini.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

async function Saluran() {
  const rows = await q<{ keperluan_id: number; syarikat_id: string; pks: string; tajuk: string; mnc: string; oleh: string; peringkat: string; respons: string | null;
    nota: string | null; tarikh_kontrak: string | null; nilai_rm: string | null; dicipta: string }>(
    `SELECT m.keperluan_id, m.syarikat_id, p.nama AS pks, k.tajuk, s.nama AS mnc, m.oleh, m.peringkat, m.respons, m.nota, m.tarikh_kontrak, m.nilai_rm, m.dicipta
     FROM minat m JOIN keperluan k ON k.id = m.keperluan_id JOIN syarikat s ON s.id = k.syarikat_id JOIN syarikat p ON p.id = m.syarikat_id
     ORDER BY m.dicipta DESC LIMIT 300`);
  const kiraan = PERINGKAT.map((p) => [p, rows.filter((r) => r.peringkat === p).length] as const);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {kiraan.map(([p, n]) => <div key={p} className="rounded-xl border border-line bg-white p-3 shadow-kad"><div className="tnum text-[20px] font-extrabold text-navy">{n}</div><div className="text-[12px] text-ink-2">{p}</div></div>)}
      </div>
      <p className={cls.bantuan}>Hanya pentadbir merekod peringkat “Kontrak direkodkan”. Penunjuk ini berasingan daripada bilangan padanan potensi.</p>
      <div className={cls.jadual}>
        <table className="w-full">
          <thead className="border-b border-line bg-[#f8fafd]"><tr><th className={cls.th}>PKS</th><th className={cls.th}>Posting</th><th className={cls.th}>Asal</th><th className={cls.th}>Peringkat</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.keperluan_id}-${r.syarikat_id}`} className="border-t border-line">
                <td className={cls.td}><b className="text-navy">{r.pks}</b>{r.respons && <div className="text-[12px] text-ink-2">Respons PKS: {r.respons}</div>}{r.nota && <div className="text-[12px] text-ink-2">“{r.nota}”</div>}</td>
                <td className={cls.td}><Link className={cls.pautan} href={`/keperluan/${r.keperluan_id}/`}>{r.tajuk}</Link><div className="text-[12px] text-ink-2">{r.mnc}</div></td>
                <td className={cls.td}>{r.oleh === 'mnc' ? 'Senarai pendek MNC' : 'Minat PKS'}<div className="text-[11.5px] text-ink-3">{tarikhMs(r.dicipta)}</div></td>
                <td className={cls.td}>
                  <form action={kemasPeringkat} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={r.keperluan_id} /><input type="hidden" name="pks" value={r.syarikat_id} />
                    <select name="peringkat" defaultValue={r.peringkat} aria-label="Peringkat" className={`${cls.pilih} !py-1.5 !text-[12.5px]`}>{PERINGKAT.map((p) => <option key={p}>{p}</option>)}</select>
                    <input name="tarikh" type="date" defaultValue={r.tarikh_kontrak?.slice(0, 10) ?? ''} aria-label="Tarikh kontrak" title="Tarikh kontrak (untuk Kontrak direkodkan)" className={`${cls.input} !w-36 !py-1.5 !text-[12.5px]`} />
                    <input name="nilai" defaultValue={r.nilai_rm ?? ''} placeholder="Nilai RM (pilihan)" aria-label="Nilai anggaran RM" className={`${cls.input} !w-32 !py-1.5 !text-[12.5px]`} />
                    <button className={`${cls.butang} !py-1.5 !text-[12.5px]`}>Simpan</button>
                  </form>
                  {r.peringkat === 'Kontrak direkodkan' && <div className="mt-1"><Pil nada="ok">Kontrak direkodkan{r.tarikh_kontrak ? ` · ${tarikhMs(r.tarikh_kontrak)}` : ''}{r.nilai_rm ? ` · RM ${Number(r.nilai_rm).toLocaleString('ms-MY')}` : ''}</Pil></div>}
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={4} className="p-6 text-center text-[13px] text-ink-2">Belum ada minat atau senarai pendek.</td></tr>}
          </tbody>
        </table>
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
      <p className="border-t border-line px-3 py-2 text-[12px] text-ink-2">300 rekod terkini. Log disimpan dalam pangkalan data dan tidak boleh disunting melalui sistem.</p>
    </div>
  );
}

