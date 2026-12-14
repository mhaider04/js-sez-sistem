import type { Metadata } from 'next';
import Link from 'next/link';
import { perlu } from '@/lib/akses';
import { adaPangkalanData, q } from '@/lib/db';
import { SELECT_KEPERLUAN, pembekalBolehPadan, senaraiPadanan, type BarisKeperluan, type PembekalPenuh } from '@/lib/keperluan';
import { KATEGORI, SIJIL, label, padankan } from '@/lib/rujukan';
import { Avatar, CincinSkor, Ikon, KepalaHalaman, Kosong, Notis, Pil, cls, nadaStatus, tarikhMs } from '@/components/ui';

export const metadata: Metadata = { title: 'Keperluan MNC · Sistem Rantaian Bekalan JS-SEZ' };
export const dynamic = 'force-dynamic';

type Cari = { status?: string; kategori?: string; milik?: string; sepadan?: string; mnc?: string };

export default async function Keperluan({ searchParams }: { searchParams: Promise<Cari> }) {
  const sesi = await perlu();
  if (!adaPangkalanData()) return <><KepalaHalaman tajuk="Keperluan MNC" /><main className={cls.halaman}><Notis nada="amaran">Pangkalan data belum disambungkan.</Notis></main></>;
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

  const dibuka = senarai.filter((k) => k.status === 'Dibuka').length;
  return (
    <>
      <KepalaHalaman
        kecil="Perolehan MNC · FR-06"
        tajuk="Keperluan MNC"
        keterangan={syarikat
          ? 'Keperluan perolehan yang diterbitkan oleh MNC di JS-SEZ. Skor menunjukkan sejauh mana profil syarikat anda sepadan dengan setiap keperluan.'
          : 'Keperluan perolehan yang diterbitkan oleh MNC di JS-SEZ. Sistem terus menyenaraikan pembekal tempatan yang sepadan bagi setiap keperluan.'}
        tindakan={(mnc || pentadbir) && <Link href="/keperluan/baru/" className={cls.terang}><Ikon n="tambah" saiz={16} />Terbit keperluan</Link>}
      />
      <main className={cls.halaman}>
        {syarikat && saya && saya.kategori.length === 0 && <div className="mb-3"><Notis nada="amaran">Profil anda belum mempunyai kategori bekalan, jadi padanan tidak dapat dikira. <Link className={cls.pautan} href="/profil/">Kemas kini profil</Link>.</Notis></div>}

        <form method="get" className={`${cls.kad} flex flex-wrap items-center gap-2.5 !p-3.5`}>
          <span className="hidden pl-1 text-ink-3 sm:block"><Ikon n="cari" /></span>
          <select name="status" defaultValue={status} aria-label="Status" className={cls.pilih}>
            <option value="Dibuka">Dibuka</option>{(pentadbir || mnc) && <><option value="Ditutup">Ditutup</option><option value="semua">Semua status</option></>}
          </select>
          <select name="kategori" defaultValue={c.kategori ?? ''} aria-label="Kategori" className={cls.pilih}><option value="">Semua kategori</option>{Object.entries(KATEGORI).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          {pentadbir && <select name="mnc" defaultValue={c.mnc ?? ''} aria-label="MNC" className={`${cls.pilih} max-w-[260px]`}><option value="">Semua MNC</option>{mncList.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}</select>}
          {mnc && <label className="flex items-center gap-2 px-1 text-[13px] font-medium"><input type="checkbox" name="milik" value="saya" defaultChecked={c.milik === 'saya'} className="size-4" />Keperluan saya sahaja</label>}
          {syarikat && <label className="flex items-center gap-2 px-1 text-[13px] font-medium"><input type="checkbox" name="sepadan" value="1" defaultChecked={c.sepadan === '1'} className="size-4" />Sepadan dengan profil saya sahaja</label>}
          <button className={cls.utama}>Tapis</button>
          <span className="tnum ml-auto pr-1 text-[13px] text-ink-2"><b className="text-ink">{baris.length}</b> keperluan{status === 'semua' ? ` · ${dibuka} dibuka` : ''}</span>
        </form>

        <div className="mt-4 grid gap-3">
          {baris.map(({ k, saya: r, padanan }) => {
            const layak = padanan.filter((x) => x.r.status === 'Layak').length, hampir = padanan.filter((x) => x.r.status === 'Hampir layak').length;
            return (
              <Link key={k.id} href={`/keperluan/${k.id}/`} className={`group ${cls.kad} block !p-5 transition hover:-translate-y-px hover:border-[#c7d6ea] hover:shadow-angkat`}>
                <div className="flex flex-wrap items-start gap-4">
                  <Avatar nama={k.mnc} saiz={44} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[16px] font-bold tracking-tight text-navy group-hover:text-biru">{k.tajuk}</span>
                      {k.status === 'Ditutup' && <Pil nada="bahaya">Ditutup</Pil>}
                      {k.sumber === 'Contoh' && <Pil nada="contoh" tajuk="Data contoh untuk demonstrasi">Contoh</Pil>}
                      {k.sumber === 'Soal selidik' && <Pil tajuk="Diimport daripada soal selidik MNC">Soal selidik</Pil>}
                      {minatSaya.has(k.id) && <Pil nada="ok">Minat dinyatakan</Pil>}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-ink-2">
                      <span className="font-semibold text-ink">{k.mnc}</span>
                      <span className="inline-flex items-center gap-1"><Ikon n="kalendar" saiz={13} />Diterbitkan {tarikhMs(k.dicipta)}</span>
                      {k.tarikh_tutup && <span className="inline-flex items-center gap-1"><Ikon n="kalendar" saiz={13} />Tutup {tarikhMs(k.tarikh_tutup)}</span>}
                      {k.kuantiti && <span className="inline-flex items-center gap-1"><Ikon n="kotak" saiz={13} />{k.kuantiti}</span>}
                    </div>
                    <div className="mt-2.5">{k.kategori.map((x) => <Pil key={x} nada="jenama">{label(KATEGORI, x)}</Pil>)}{k.sijil_wajib.map((x) => <Pil key={x} tajuk="Sijil wajib">{label(SIJIL, x)}</Pil>)}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 self-center">
                    {syarikat && (r ? (
                      <div className="flex items-center gap-3">
                        <div className="text-right"><Pil nada={nadaStatus(r.status)}>{r.status}</Pil>{r.jurang.length > 0 && <div className="max-w-[180px] text-[11.5px] text-ink-2">Kurang: {r.jurang.map((x) => label(SIJIL, x)).join(', ')}</div>}</div>
                        <CincinSkor skor={r.skor} status={r.status} />
                      </div>
                    ) : <span className="max-w-[160px] text-right text-[12px] text-ink-3">Tidak sepadan dengan kategori anda</span>)}
                    {(pentadbir || mnc) && (
                      <div className="grid grid-cols-3 divide-x divide-line rounded-xl bg-[#f6f8fc] text-center ring-1 ring-line">
                        <div className="px-3 py-2"><div className="tnum text-[18px] font-extrabold text-[#157347]">{layak}</div><div className="text-[10.5px] font-semibold text-ink-2 uppercase">Layak</div></div>
                        <div className="px-3 py-2"><div className="tnum text-[18px] font-extrabold text-[#b7791f]">{hampir}</div><div className="text-[10.5px] font-semibold text-ink-2 uppercase">Hampir</div></div>
                        <div className="px-3 py-2"><div className="tnum text-[18px] font-extrabold text-biru">{k.minat}</div><div className="text-[10.5px] font-semibold text-ink-2 uppercase">Minat</div></div>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
          {!baris.length && <Kosong tajuk="Tiada keperluan sepadan dengan tapisan ini">Cuba tukar status atau kategori.{pentadbir ? ' Pentadbir boleh memuatkan data contoh di halaman Pendaftaran Syarikat.' : ''}</Kosong>}
        </div>
        {mnc && <p className={`${cls.bantuan} mt-4`}>Kiraan padanan hanya termasuk pembekal yang bersetuju profil mereka dipaparkan kepada MNC.</p>}
      </main>
    </>
  );
}
