import Link from 'next/link';
import { notFound } from 'next/navigation';
import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import { responsMinat, senaraiPendek, togolKeperluan, togolMinat } from '@/app/tindakan';
import { SELECT_KEPERLUAN, pksBolehPadan, pksSatu, senaraiPadanan, type BarisKeperluan, type PksPenuh } from '@/lib/keperluan';
import { LOKASI, padankanPosting, type Hasil, type Sebab } from '@/lib/enjin';
import { KATEGORI, SIJIL, label } from '@/lib/rujukan';
import { Avatar, CincinSkor, Ikon, KepalaHalaman, Kosong, Notis, Pil, cls, tarikhMs } from '@/components/ui';

export const dynamic = 'force-dynamic';

const TANDA = { ya: ['✓', 'text-[#157347]'], tidak: ['✗', 'text-[#b2382a]'], menunggu: ['…', 'text-[#b7791f]'], belum: ['–', 'text-ink-3'] } as const;
function Baris({ s }: { s: Sebab }) {
  const [t, w] = TANDA[s.tanda];
  return <li className="flex gap-2"><span className={`w-3 shrink-0 font-bold ${w}`}>{t}</span><span className="min-w-0 flex-1">{s.teks}</span>{s.mata && <span className="tnum shrink-0 text-ink-3">{s.mata}</span>}</li>;
}
function Sebab({ r }: { r: Hasil }) {
  return (
    <div className="grid gap-3 text-[12.5px] sm:grid-cols-2">
      <div>
        <div className="text-[11px] font-semibold tracking-wide text-ink-2 uppercase">Tapisan wajib</div>
        <ul className="mt-1 space-y-0.5">
          <Baris s={{ tanda: 'ya', teks: `Kategori: ${r.kategori.map((k) => label(KATEGORI, k)).join(', ')}` }} />
          {r.wajib.map((s, i) => <Baris key={i} s={s} />)}
          {!r.wajib.length && <Baris s={{ tanda: 'belum', teks: 'Tiada sijil wajib diminta' }} />}
        </ul>
      </div>
      <div>
        <div className="text-[11px] font-semibold tracking-wide text-ink-2 uppercase">Keperluan diutamakan{r.skor !== null ? ` · skor ${r.skor}/100` : ''}</div>
        <ul className="mt-1 space-y-0.5">
          {r.diutamakan.map((s, i) => <Baris key={i} s={s} />)}
          {r.belumDigunakan.map((b) => <Baris key={b} s={{ tanda: 'belum', teks: `${b}: data PKS tiada, belum digunakan dalam skor` }} />)}
          {!r.diutamakan.length && !r.belumDigunakan.length && <Baris s={{ tanda: 'belum', teks: 'Posting tidak menyatakan keperluan diutamakan' }} />}
        </ul>
      </div>
    </div>
  );
}

export default async function PostingButiran({ params }: { params: Promise<{ id: string }> }) {
  const sesi = await perlu('pentadbir', 'mnc', 'syarikat');
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [k] = await q<BarisKeperluan>(`${SELECT_KEPERLUAN} WHERE k.id = $1`, [id]);
  if (!k) notFound();
  const pemilik = sesi.p === 'mnc' && sesi.s === k.syarikat_id;
  const pentadbir = sesi.p === 'pentadbir';
  if (sesi.p === 'mnc' && !pemilik) notFound();
  if (k.status === 'Ditutup' && !pentadbir && !pemilik) notFound();

  const saya: PksPenuh | null = sesi.p === 'syarikat' && sesi.s ? await pksSatu(sesi.s) : null;
  const r = saya ? padankanPosting(saya, k) : null;
  const [minatSaya] = saya ? await q<{ oleh: string; peringkat: string; respons: string | null }>('SELECT oleh, peringkat, respons FROM minat WHERE keperluan_id = $1 AND syarikat_id = $2', [id, saya.id]) : [];
  const padanan = pentadbir || pemilik ? senaraiPadanan(k, await pksBolehPadan(!pentadbir)) : [];
  const minat = pentadbir || pemilik ? await q<{ syarikat_id: string; nama: string; nota: string | null; dicipta: string; oleh: string; peringkat: string; respons: string | null }>(
    `SELECT m.syarikat_id, s.nama, m.nota, m.dicipta, m.oleh, m.peringkat, m.respons FROM minat m JOIN syarikat s ON s.id = m.syarikat_id WHERE m.keperluan_id = $1 ORDER BY m.dicipta DESC`, [id]) : [];
  const minatMap = new Map(minat.map((m) => [m.syarikat_id, m]));
  const calon = padanan.filter((x) => x.r.kelas === 'calon'), hampir = padanan.filter((x) => x.r.kelas === 'hampir');

  const Medan = ({ t, children }: { t: string; children: React.ReactNode }) => <div><dt className="text-[11.5px] font-semibold tracking-wide text-ink-2 uppercase">{t}</dt><dd className="mt-1">{children}</dd></div>;
  const keutamaan = [
    k.proses.length && `Proses: ${k.proses.join(', ')}`, k.kumpulan_industri.length && `Kumpulan industri: ${k.kumpulan_industri.join(', ')}`,
    k.sektor.length && `Sektor: ${k.sektor.join(', ')}`, k.lokasi.length && `Lokasi: ${k.lokasi.map((l) => LOKASI[l] ?? l).join(' atau ')}`,
    k.kapasiti_perlu && 'Ada ruang kapasiti', k.pengalaman_mnc && 'Pengalaman membekal MNC', k.eksport_perlu && 'Pengalaman eksport',
  ].filter(Boolean) as string[];

  const KadPks = ({ s, r }: { s: PksPenuh; r: Hasil }) => {
    const m = minatMap.get(s.id);
    return (
      <div className="rounded-xl border border-line p-4 text-[13px]">
        <div className="flex flex-wrap items-start gap-3">
          {r.skor !== null ? <CincinSkor skor={r.skor} saiz={48} /> : <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#f1f4f9] text-[10px] font-semibold text-ink-3">tiada skor</span>}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {pentadbir ? <Link className="text-[14px] font-bold text-navy hover:text-biru" href={`/pentadbir/syarikat/${encodeURIComponent(s.id)}/`}>{s.nama}</Link> : <b className="text-[14px] text-navy">{s.nama}</b>}
              {m && <Pil nada="info">{m.peringkat}{m.respons ? ` · ${m.respons}` : ''}</Pil>}
              {pentadbir && !s.papar_kepada_mnc && <Pil nada="bahaya" tajuk="Tidak dipaparkan kepada MNC">tiada persetujuan</Pil>}
            </div>
            <div className="mt-0.5 flex flex-wrap gap-x-3 text-[12px] text-ink-2">
              <span>{s.negeri ?? 'Negeri tidak dinyatakan'}{s.lingkaran ? ` (${s.lingkaran})` : ''}</span>{s.saiz && <span>{s.saiz}</span>}{s.kumpulan && <span>{s.kumpulan}</span>}
            </div>
            {s.produk && <div className="mt-1 line-clamp-2 text-ink-2">{s.produk}</div>}
          </div>
          {k.status === 'Dibuka' && (!m || m.peringkat === 'Minat dinyatakan') && r.kelas === 'calon' && (pemilik || pentadbir) && (
            <form action={senaraiPendek}><input type="hidden" name="id" value={k.id} /><input type="hidden" name="pks" value={s.id} /><button className={`${cls.butang} !py-1.5 !text-[12.5px]`}>Senarai pendek</button></form>
          )}
        </div>
        <div className="mt-3 border-t border-line pt-3"><Sebab r={r} /></div>
      </div>
    );
  };

  return (
    <>
      <KepalaHalaman
        kembali={{ href: '/keperluan/', label: sesi.p === 'syarikat' ? 'Kembali ke peluang' : 'Kembali ke posting' }}
        kecil={k.mnc}
        tajuk={k.tajuk}
        keterangan={<span className="inline-flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5"><span className={`size-2 rounded-full ${k.status === 'Dibuka' ? 'bg-[#3ddc97]' : 'bg-[#ff7a6b]'}`} />{k.status}</span>
          <span>Diterbitkan {tarikhMs(k.dicipta)}</span>
          {k.tarikh_tutup && <span>Tutup {tarikhMs(k.tarikh_tutup)}</span>}
          {k.sumber === 'Soal selidik' && <span className="rounded-full bg-white/12 px-2 py-0.5 text-[11.5px] font-semibold">Keperluan umum daripada soal selidik</span>}
        </span>}
        tindakan={(pentadbir || pemilik) && (
          <form action={togolKeperluan}><input type="hidden" name="id" value={k.id} />
            <button className={cls.terang}>{k.status === 'Dibuka' ? 'Tutup posting' : 'Buka semula posting'}</button></form>
        )}
      />
      <main className={cls.halaman}>
        <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
          <section className={`${cls.kad} self-start`}>
            <div className="flex items-center gap-3">
              <Avatar nama={k.mnc} saiz={44} />
              <div><div className="text-[14px] font-bold text-navy">{k.mnc}</div><div className="text-[12px] text-ink-2">MNC · JS-SEZ</div></div>
            </div>
            <dl className="mt-5 space-y-4 text-[13.5px]">
              {k.produk && <Medan t="Produk / perkhidmatan">{k.produk}</Medan>}
              <Medan t="Kategori bekalan">{k.kategori.map((x) => <Pil key={x} nada="jenama">{label(KATEGORI, x)}</Pil>)}</Medan>
              <Medan t="Sijil wajib">{k.sijil_wajib.length ? k.sijil_wajib.map((x) => <Pil key={x} nada="info">{label(SIJIL, x)}</Pil>) : <span className="text-ink-2">Tiada dinyatakan</span>}</Medan>
              <Medan t="Keperluan diutamakan">{keutamaan.length ? <ul className="list-disc space-y-0.5 pl-4">{keutamaan.map((x) => <li key={x}>{x}</li>)}</ul> : <span className="text-ink-2">Tiada dinyatakan</span>}</Medan>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#f6f8fc] p-3 ring-1 ring-line"><dt className="text-[11px] font-semibold text-ink-2 uppercase">Kuantiti</dt><dd className="mt-0.5 font-semibold">{k.kuantiti ?? 'Data tidak tersedia'}</dd></div>
                <div className="rounded-xl bg-[#f6f8fc] p-3 ring-1 ring-line"><dt className="text-[11px] font-semibold text-ink-2 uppercase">Penghantaran</dt><dd className="mt-0.5 font-semibold">{k.lokasi_penghantaran ?? 'Data tidak tersedia'}</dd></div>
              </div>
            </dl>
            {k.keterangan && <div className="mt-5 border-t border-line pt-4"><div className="text-[11.5px] font-semibold tracking-wide text-ink-2 uppercase">Spesifikasi dan keterangan</div><p className="mt-1.5 text-[13.5px] leading-relaxed whitespace-pre-line">{k.keterangan}</p></div>}
          </section>

          <div className="min-w-0 space-y-5">
            {sesi.p === 'syarikat' && (
              <section className={cls.kad}>
                <h2 className={cls.h2}>Padanan dengan profil anda</h2>
                {!saya || saya.kategori.length === 0 ? (
                  <div className="mt-3"><Notis nada="amaran">Lengkapkan kategori bekalan dalam <Link className={cls.pautan} href="/profil/">profil anda</Link> untuk melihat padanan.</Notis></div>
                ) : r ? (
                  <div className="mt-3 space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <Pil nada={r.kelas === 'calon' ? 'ok' : 'amaran'}>{r.kelas === 'calon' ? 'Padanan potensi: anda dalam senarai calon MNC' : 'Hampir sepadan'}</Pil>
                      {r.kurang.length > 0 && <span className="text-[13px]">Yang masih kurang: <b>{r.kurang.map((x) => label(SIJIL, x)).join(', ')}</b> (sijil disahkan pentadbir). <Link className={cls.pautan} href="/profil/#sijil">Muat naik sijil</Link></span>}
                    </div>
                    <Sebab r={r} />
                  </div>
                ) : <p className="mt-2 text-[13px] text-ink-2">Kategori bekalan anda tidak sepadan dengan posting ini.</p>}
                {saya && k.status === 'Dibuka' && (!minatSaya || minatSaya.oleh === 'pks') && (
                  <form action={togolMinat} className="mt-5 space-y-2 border-t border-line pt-4"><input type="hidden" name="id" value={k.id} />
                    {!minatSaya && <textarea name="nota" rows={2} maxLength={500} placeholder="Nota ringkas kepada MNC dan pentadbir (pilihan)" className={cls.input} />}
                    <button className={minatSaya ? cls.butang : cls.utama}><Ikon n="hati" saiz={15} />{minatSaya ? 'Tarik balik minat' : 'Nyatakan minat'}</button>
                    {!saya.papar_kepada_mnc && <p className={cls.bantuan}>Profil anda belum dibenarkan untuk dipaparkan kepada MNC. Ubah tetapan ini di <Link className={cls.pautan} href="/profil/">profil</Link>.</p>}
                  </form>
                )}
                {minatSaya?.oleh === 'mnc' && (
                  <form action={responsMinat} className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4"><input type="hidden" name="id" value={k.id} />
                    <span className="text-[13px]">MNC menyenarai pendek syarikat anda{minatSaya.respons ? ` · respons anda: ${minatSaya.respons}` : ''}.</span>
                    {['Berminat', 'Perlu maklumat lanjut', 'Tidak berminat'].map((x) => <button key={x} name="respons" value={x} className={`${cls.butang} !py-1.5 !text-[12.5px]`}>{x}</button>)}
                  </form>
                )}
              </section>
            )}

            {(pentadbir || pemilik) && <>
              <div className="grid grid-cols-3 gap-3">
                {[[calon.length, 'calon pembekal', 'text-[#157347]'], [hampir.length, 'hampir sepadan', 'text-[#b7791f]'], [minat.length, 'dalam saluran minat', 'text-biru']].map(([n, l, w]) => (
                  <div key={String(l)} className="rounded-2xl border border-line bg-white p-4 shadow-kad"><div className={`tnum text-[26px] font-extrabold ${w}`}>{n}</div><div className="text-[12.5px] text-ink-2">{l}</div></div>
                ))}
              </div>
              <section className={cls.kad}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className={cls.h2}>Calon pembekal ({calon.length})</h2>
                  <span className={cls.bantuan}>Lulus tapisan wajib; disusun ikut skor keperluan diutamakan.</span>
                </div>
                <div className="mt-4 space-y-2.5">
                  {calon.map(({ s, r }) => <KadPks key={s.id} s={s} r={r} />)}
                  {!calon.length && <Kosong tajuk="Belum ada calon pembekal">Tiada PKS yang memegang semua sijil wajib yang disahkan. Lihat senarai hampir sepadan di bawah.</Kosong>}
                </div>
              </section>
              {hampir.length > 0 && (
                <details className={cls.kad}>
                  <summary className="cursor-pointer text-[16px] font-bold tracking-tight text-navy">Hampir sepadan ({hampir.length}) <span className="text-[12.5px] font-normal text-ink-2">· sijil wajib belum disahkan</span></summary>
                  <div className="mt-4 space-y-2.5">{hampir.map(({ s, r }) => <KadPks key={s.id} s={s} r={r} />)}</div>
                </details>
              )}
              <section className={cls.kad}>
                <h2 className={cls.h2}>Saluran minat ({minat.length})</h2>
                {minat.length ? (
                  <ul className="mt-3 divide-y divide-line text-[13px]">{minat.map((m) => (
                    <li key={m.syarikat_id} className="flex gap-3 py-3"><Avatar nama={m.nama} saiz={32} /><div><b className="text-navy">{m.nama}</b> <Pil nada="info">{m.peringkat}</Pil>{m.respons && <Pil>{m.respons}</Pil>}<span className="text-ink-2"> · {m.oleh === 'mnc' ? 'senarai pendek MNC' : 'minat PKS'} · {tarikhMs(m.dicipta)}</span>{m.nota && <div className="mt-0.5 text-ink-2">“{m.nota}”</div>}</div></li>
                  ))}</ul>
                ) : <p className="mt-2 text-[13px] text-ink-2">Belum ada.</p>}
                {pemilik && <p className={`${cls.bantuan} mt-3`}>Maklumat hubungan PKS tidak dipaparkan secara terus. Pentadbir menyelaras hubungan dan merekod peringkat hingga kontrak.</p>}
              </section>
            </>}
            <p className={cls.bantuan}>Padanan potensi sahaja: bukan hubungan perniagaan sebenar dan bukan keputusan perolehan. Keputusan memilih pembekal kekal pada MNC.</p>
          </div>
        </div>
      </main>
    </>
  );
}
