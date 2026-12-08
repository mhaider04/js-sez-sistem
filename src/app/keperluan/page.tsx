import type { Metadata } from 'next';
import Link from 'next/link';
import { perlu } from '@/lib/akses';
import { adaPangkalanData, q } from '@/lib/db';
import { SELECT_KEPERLUAN, pembekalBolehPadan, senaraiPadanan, type BarisKeperluan, type PembekalPenuh } from '@/lib/keperluan';
import { KATEGORI, SIJIL, label, padankan } from '@/lib/rujukan';
import { Notis, Pil, cls, nadaStatus, tarikhMs } from '@/components/ui';

export const metadata: Metadata = { title: 'Keperluan MNC · Sistem Rantaian Bekalan JS-SEZ' };
export const dynamic = 'force-dynamic';

type Cari = { status?: string; kategori?: string; milik?: string; sepadan?: string; mnc?: string };

export default async function Keperluan({ searchParams }: { searchParams: Promise<Cari> }) {
  const sesi = await perlu();
  if (!adaPangkalanData()) return <main className={cls.halaman}><h1 className={cls.h1}>Keperluan MNC</h1><div className="mt-4"><Notis nada="amaran">Pangkalan data belum disambungkan.</Notis></div></main>;
  const c = await searchParams;
  const pentadbir = sesi.p === 'pentadbir', mnc = sesi.p === 'mnc', syarikat = sesi.p === 'syarikat';

  const syarat: string[] = [], p: unknown[] = [];
  const tambah = (s: string, v: unknown) => { p.push(v); syarat.push(s.replace('?', `$${p.length}`)); };
  const status = c.status === 'Ditutup' || c.status === 'semua' ? c.status : 'Dibuka';
  // Keperluan ditutup hanya kelihatan kepada pentadbir dan MNC pemiliknya.
  if (status !== 'semua') tambah('k.status = ?', status);
  if (!pentadbir) { if (mnc) tambah(`(k.status = 'Dibuka' OR k.syarikat_id = ?)`, sesi.s); else syarat.push(`k.status = 'Dibuka'`); }
  if (mnc && c.milik === 'saya') tambah('k.syarikat_id = ?', sesi.s);
  if (pentadbir && c.mnc) tambah('k.syarikat_id = ?', c.mnc);
  if (c.kategori && KATEGORI[c.kategori]) tambah('? = ANY(k.kategori)', c.kategori);
  const senarai = await q<BarisKeperluan>(`${SELECT_KEPERLUAN} ${syarat.length ? 'WHERE ' + syarat.join(' AND ') : ''} ORDER BY k.status, k.dicipta DESC`, p);

  const pembekal = pentadbir || mnc ? await pembekalBolehPadan(mnc) : [];
  let saya: PembekalPenuh | null = null;
  if (syarikat && sesi.s) [saya] = await q<PembekalPenuh>(`SELECT id, nama, negeri, kategori, jenis_bahan, sijil, kapasiti, skor_kesediaan, tahap_pengesahan, saiz, kelas_kesediaan, papar_kepada_mnc, produk FROM syarikat WHERE id = $1`, [sesi.s]);
  const minatSaya = syarikat && sesi.s ? new Set((await q<{ keperluan_id: number }>('SELECT keperluan_id FROM minat WHERE syarikat_id = $1', [sesi.s])).map((x) => x.keperluan_id)) : new Set<number>();
  const mncList = pentadbir ? await q<{ id: string; nama: string }>(`SELECT id, nama FROM syarikat WHERE jenis = 'mnc' ORDER BY nama`) : [];

  const baris = senarai.map((k) => ({ k, saya: saya ? padankan(saya, k) : null, padanan: pembekal.length ? senaraiPadanan(k, pembekal) : [] }))
    .filter((x) => !(syarikat && c.sepadan === '1') || x.saya);

  return (
    <main className={cls.halaman}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={cls.h1}>Keperluan MNC</h1>
          <p className={cls.bantuan}>Keperluan perolehan yang diterbitkan oleh MNC di JS-SEZ (FR-06). Semua pengguna berdaftar boleh melihat keperluan yang dibuka.</p>
        </div>
        {(mnc || pentadbir) && <Link href="/keperluan/baru/" className={cls.utama}>+ Terbit keperluan</Link>}
      </div>
      {syarikat && saya && saya.kategori.length === 0 && <div className="mt-3"><Notis nada="amaran">Profil anda belum mempunyai kategori bekalan, jadi padanan tidak dapat dikira. <Link className={cls.pautan} href="/profil/">Kemas kini profil</Link>.</Notis></div>}

      <form method="get" className={`${cls.kad} mt-4 flex flex-wrap items-center gap-2`}>
        <select name="status" defaultValue={status} aria-label="Status" className={`${cls.input} w-auto`}>
          <option value="Dibuka">Dibuka</option>{(pentadbir || mnc) && <><option value="Ditutup">Ditutup</option><option value="semua">Semua status</option></>}
        </select>
        <select name="kategori" defaultValue={c.kategori ?? ''} aria-label="Kategori" className={`${cls.input} w-auto`}><option value="">Semua kategori</option>{Object.entries(KATEGORI).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        {pentadbir && <select name="mnc" defaultValue={c.mnc ?? ''} aria-label="MNC" className={`${cls.input} w-auto`}><option value="">Semua MNC</option>{mncList.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}</select>}
        {mnc && <label className="flex items-center gap-1.5 text-[13px]"><input type="checkbox" name="milik" value="saya" defaultChecked={c.milik === 'saya'} className="size-4" />Keperluan saya sahaja</label>}
        {syarikat && <label className="flex items-center gap-1.5 text-[13px]"><input type="checkbox" name="sepadan" value="1" defaultChecked={c.sepadan === '1'} className="size-4" />Sepadan dengan profil saya sahaja</label>}
        <button className={cls.butang}>Tapis</button>
        <span className="tnum ml-auto text-[13px] text-ink-2">{baris.length} keperluan</span>
      </form>

      <div className="mt-4 space-y-3">
        {baris.map(({ k, saya: r, padanan }) => {
          const layak = padanan.filter((x) => x.r.status === 'Layak').length, hampir = padanan.filter((x) => x.r.status === 'Hampir layak').length;
          return (
            <Link key={k.id} href={`/keperluan/${k.id}/`} className={`${cls.kad} block transition hover:border-[#9fb6d1]`}>
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold text-navy">{k.tajuk}</span>
                    {k.status === 'Ditutup' && <Pil nada="bahaya">Ditutup</Pil>}
                    {k.sumber === 'Soal selidik' && <Pil tajuk="Diimport daripada soal selidik MNC">Soal selidik</Pil>}
                    {minatSaya.has(k.id) && <Pil nada="ok">Minat dinyatakan</Pil>}
                  </div>
                  <div className="mt-0.5 text-[13px] text-ink-2">{k.mnc} · diterbitkan {tarikhMs(k.dicipta)}{k.tarikh_tutup ? ` · tutup ${tarikhMs(k.tarikh_tutup)}` : ''}{k.kuantiti ? ` · ${k.kuantiti}` : ''}</div>
                  <div className="mt-2">{k.kategori.map((x) => <Pil key={x} nada="jenama">{label(KATEGORI, x)}</Pil>)}</div>
                  {k.sijil_wajib.length > 0 && <div className="mt-1 text-[12px] text-ink-2">Sijil wajib: {k.sijil_wajib.map((x) => label(SIJIL, x)).join(', ')}</div>}
                </div>
                <div className="text-right text-[13px]">
                  {syarikat && (r ? <><div className="text-[20px] font-bold text-navy">{r.skor}</div><Pil nada={nadaStatus(r.status)}>{r.status}</Pil>{r.jurang.length > 0 && <div className="text-[11px] text-ink-2">Kurang: {r.jurang.map((x) => label(SIJIL, x)).join(', ')}</div>}</> : <span className="text-ink-2">Tidak sepadan dengan kategori anda</span>)}
                  {(pentadbir || mnc) && <><div><Pil nada="ok">{layak} layak</Pil><Pil nada="amaran">{hampir} hampir layak</Pil></div><div className="text-[12px] text-ink-2">{k.minat} pembekal menyatakan minat</div></>}
                </div>
              </div>
            </Link>
          );
        })}
        {!baris.length && <div className={`${cls.kad} text-center text-[13px] text-ink-2`}>Tiada keperluan sepadan dengan tapisan ini.</div>}
      </div>
      {mnc && <p className={`${cls.bantuan} mt-3`}>Kiraan padanan hanya termasuk pembekal yang bersetuju profil mereka dipaparkan kepada MNC.</p>}
    </main>
  );
}
