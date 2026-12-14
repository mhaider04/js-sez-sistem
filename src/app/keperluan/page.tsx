import type { Metadata } from 'next';
import Link from 'next/link';
import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import { SELECT_KEPERLUAN, pksBolehPadan, pksSatu, senaraiPadanan, type BarisKeperluan } from '@/lib/keperluan';
import { padankanPosting } from '@/lib/enjin';
import { KATEGORI, SIJIL, label } from '@/lib/rujukan';
import { Avatar, CincinSkor, Ikon, KepalaHalaman, Kosong, Notis, Pil, cls, tarikhMs } from '@/components/ui';

export const metadata: Metadata = { title: 'Posting MNC · Portal Rantaian Johor' };
export const dynamic = 'force-dynamic';

type Cari = { status?: string; kategori?: string; semua?: string; mnc?: string };

export default async function Keperluan({ searchParams }: { searchParams: Promise<Cari> }) {
  const sesi = await perlu('pentadbir', 'mnc', 'syarikat');
  const c = await searchParams;
  const pentadbir = sesi.p === 'pentadbir', mnc = sesi.p === 'mnc', pks = sesi.p === 'syarikat';

  const syarat: string[] = [], p: unknown[] = [];
  const tambah = (s: string, v: unknown) => { p.push(v); syarat.push(s.replace('?', `$${p.length}`)); };
  const status = pks ? 'Dibuka' : c.status === 'Ditutup' || c.status === 'semua' ? c.status : 'Dibuka';
  if (status !== 'semua') tambah('k.status = ?', status);
  if (mnc) tambah('k.syarikat_id = ?', sesi.s);
  if (pentadbir && c.mnc) tambah('k.syarikat_id = ?', c.mnc);
  if (c.kategori && KATEGORI[c.kategori]) tambah('? = ANY(k.kategori)', c.kategori);
  const senarai = await q<BarisKeperluan>(`${SELECT_KEPERLUAN} ${syarat.length ? 'WHERE ' + syarat.join(' AND ') : ''} ORDER BY k.status, (k.sumber = 'Soal selidik'), k.dicipta DESC`, p);

  const semuaPks = pentadbir || mnc ? await pksBolehPadan(mnc) : [];
  const saya = pks && sesi.s ? await pksSatu(sesi.s) : null;
  const minatSaya = pks ? new Map((await q<{ keperluan_id: number; peringkat: string }>('SELECT keperluan_id, peringkat FROM minat WHERE syarikat_id = $1', [sesi.s])).map((x) => [x.keperluan_id, x.peringkat])) : new Map();
  const mncList = pentadbir ? await q<{ id: string; nama: string }>(`SELECT id, nama FROM syarikat WHERE jenis = 'mnc' ORDER BY nama`) : [];

  const baris = senarai
    .map((k) => ({ k, r: saya ? padankanPosting(saya, k) : null, padanan: semuaPks.length ? senaraiPadanan(k, semuaPks) : [] }))
    .filter((x) => !pks || c.semua === '1' || x.r)
    .sort((a, b) => (pks ? (a.r?.kelas === 'calon' ? 0 : a.r ? 1 : 2) - (b.r?.kelas === 'calon' ? 0 : b.r ? 1 : 2) || (b.r?.skor ?? -1) - (a.r?.skor ?? -1) : 0));

  return (
    <>
      <KepalaHalaman
        kecil={pks ? 'Paparan PKS' : mnc ? 'Paparan MNC' : 'Paparan pentadbir'}
        tajuk={pks ? 'Peluang: posting MNC yang sepadan' : mnc ? 'Posting keperluan anda' : 'Posting keperluan MNC'}
        keterangan={pks
          ? 'Posting MNC yang sepadan dengan kategori bekalan anda. “Hampir sepadan” bermaksud sijil wajib belum disahkan; lihat apa yang masih kurang.'
          : 'Bagi setiap posting, sistem menyenaraikan calon PKS (lulus sijil wajib yang disahkan) dan PKS yang hampir sepadan.'}
        tindakan={(mnc || pentadbir) && <Link href="/keperluan/baru/" className={cls.terang}><Ikon n="tambah" saiz={16} />Terbit posting</Link>}
      />
      <main className={cls.halaman}>
        {pks && saya && saya.kategori.length === 0 && <div className="mb-3"><Notis nada="amaran">Profil anda belum mempunyai kategori bekalan, jadi padanan tidak dapat dikira. <Link className={cls.pautan} href="/profil/">Kemas kini profil</Link>.</Notis></div>}

        <form method="get" className={`${cls.kad} flex flex-wrap items-center gap-2.5 !p-3.5`}>
          <span className="hidden pl-1 text-ink-3 sm:block"><Ikon n="cari" /></span>
          {!pks && <select name="status" defaultValue={status} aria-label="Status" className={cls.pilih}><option value="Dibuka">Dibuka</option><option value="Ditutup">Ditutup</option><option value="semua">Semua status</option></select>}
          <select name="kategori" defaultValue={c.kategori ?? ''} aria-label="Kategori" className={`${cls.pilih} max-w-[280px]`}><option value="">Semua kategori</option>{Object.entries(KATEGORI).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          {pentadbir && <select name="mnc" defaultValue={c.mnc ?? ''} aria-label="MNC" className={`${cls.pilih} max-w-[260px]`}><option value="">Semua MNC</option>{mncList.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}</select>}
          {pks && <label className="flex items-center gap-2 px-1 text-[13px] font-medium"><input type="checkbox" name="semua" value="1" defaultChecked={c.semua === '1'} className="size-4" />Tunjuk juga posting yang tidak sepadan</label>}
          <button className={cls.utama}>Tapis</button>
          <span className="tnum ml-auto pr-1 text-[13px] text-ink-2"><b className="text-ink">{baris.length}</b> posting</span>
        </form>

        <div className="mt-4 grid gap-3">
          {baris.map(({ k, r, padanan }) => {
            const calon = padanan.filter((x) => x.r.kelas === 'calon').length, hampir = padanan.filter((x) => x.r.kelas === 'hampir').length;
            return (
              <Link key={k.id} href={`/keperluan/${k.id}/`} className={`group ${cls.kad} block !p-5 transition hover:-translate-y-px hover:border-[#c7d6ea] hover:shadow-angkat`}>
                <div className="flex flex-wrap items-start gap-4">
                  <Avatar nama={k.mnc} saiz={44} />
                  <div className="min-w-0 flex-1 basis-[300px]">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[16px] font-bold tracking-tight text-navy group-hover:text-biru">{k.tajuk}</span>
                      {k.status === 'Ditutup' && <Pil nada="bahaya">Ditutup</Pil>}
                      {k.sumber === 'Soal selidik' && <Pil tajuk="Keperluan umum daripada soal selidik MNC">Soal selidik</Pil>}
                      {minatSaya.has(k.id) && <Pil nada="info">{minatSaya.get(k.id)}</Pil>}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-ink-2">
                      <span className="font-semibold text-ink">{k.mnc}</span>
                      {k.produk && <span>{k.produk}</span>}
                      {k.tarikh_tutup && <span className="inline-flex items-center gap-1"><Ikon n="kalendar" saiz={13} />Tutup {tarikhMs(k.tarikh_tutup)}</span>}
                      {k.kuantiti && <span className="inline-flex items-center gap-1"><Ikon n="kotak" saiz={13} />{k.kuantiti}</span>}
                    </div>
                    <div className="mt-2.5">{k.kategori.map((x) => <Pil key={x} nada="jenama">{label(KATEGORI, x)}</Pil>)}{k.sijil_wajib.map((x) => <Pil key={x} tajuk="Sijil wajib">Wajib: {label(SIJIL, x)}</Pil>)}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 self-center">
                    {pks && (r ? (
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <Pil nada={r.kelas === 'calon' ? 'ok' : 'amaran'}>{r.kelas === 'calon' ? 'Padanan potensi' : 'Hampir sepadan'}</Pil>
                          {r.kurang.length > 0 && <div className="max-w-[200px] text-[11.5px] text-ink-2">Kurang: {r.kurang.map((x) => label(SIJIL, x)).join(', ')} (disahkan)</div>}
                        </div>
                        {r.skor !== null && <CincinSkor skor={r.skor} />}
                      </div>
                    ) : <span className="max-w-[160px] text-right text-[12px] text-ink-3">Kategori bekalan tidak sepadan</span>)}
                    {(pentadbir || mnc) && (
                      <div className="grid grid-cols-3 divide-x divide-line rounded-xl bg-[#f6f8fc] text-center ring-1 ring-line">
                        <div className="px-3 py-2"><div className="tnum text-[18px] font-extrabold text-[#157347]">{calon}</div><div className="text-[10.5px] font-semibold text-ink-2 uppercase">Calon</div></div>
                        <div className="px-3 py-2"><div className="tnum text-[18px] font-extrabold text-[#b7791f]">{hampir}</div><div className="text-[10.5px] font-semibold text-ink-2 uppercase">Hampir</div></div>
                        <div className="px-3 py-2"><div className="tnum text-[18px] font-extrabold text-biru">{k.minat}</div><div className="text-[10.5px] font-semibold text-ink-2 uppercase">Minat</div></div>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
          {!baris.length && <Kosong tajuk={mnc ? 'Belum ada posting' : 'Tiada posting sepadan dengan tapisan ini'}>{mnc ? 'Terbitkan posting keperluan pertama anda.' : 'Cuba tukar tapisan.'}</Kosong>}
        </div>
        <p className={`${cls.bantuan} mt-4`}>Padanan potensi sahaja: bukan hubungan perniagaan sebenar dan bukan keputusan perolehan.{mnc ? ' Kiraan hanya termasuk PKS yang bersetuju profil mereka dipaparkan kepada MNC.' : ''}</p>
      </main>
    </>
  );
}
