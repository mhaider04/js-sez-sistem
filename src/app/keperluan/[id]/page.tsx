import Link from 'next/link';
import { notFound } from 'next/navigation';
import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import { togolKeperluan, togolMinat } from '@/app/tindakan';
import { SELECT_KEPERLUAN, pembekalBolehPadan, senaraiPadanan, type BarisKeperluan, type PembekalPenuh } from '@/lib/keperluan';
import { KATEGORI, SIJIL, label, padankan } from '@/lib/rujukan';
import { Avatar, CincinSkor, Ikon, KepalaHalaman, Kosong, Notis, Pil, TAHAP, cls, nadaKelas, nadaStatus, tarikhMs } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function KeperluanButiran({ params }: { params: Promise<{ id: string }> }) {
  const sesi = await perlu();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [k] = await q<BarisKeperluan>(`${SELECT_KEPERLUAN} WHERE k.id = $1`, [id]);
  if (!k) notFound();
  const pemilik = sesi.p === 'mnc' && sesi.s === k.syarikat_id;
  const pentadbir = sesi.p === 'pentadbir';
  if (k.status === 'Ditutup' && !pentadbir && !pemilik) notFound();

  let saya: PembekalPenuh | null = null, minatSaya = false;
  if (sesi.p === 'syarikat' && sesi.s) {
    [saya] = await q<PembekalPenuh>(`SELECT id, nama, negeri, kategori, jenis_bahan, sijil, kapasiti, skor_kesediaan, tahap_pengesahan, saiz, kelas_kesediaan, papar_kepada_mnc, produk FROM syarikat WHERE id = $1`, [sesi.s]);
    minatSaya = (await q('SELECT 1 FROM minat WHERE keperluan_id = $1 AND syarikat_id = $2', [id, sesi.s])).length > 0;
  }
  const r = saya ? padankan(saya, k) : null;
  const padanan = pentadbir || pemilik ? senaraiPadanan(k, await pembekalBolehPadan(!pentadbir)) : [];
  const minat = pentadbir || pemilik ? await q<{ syarikat_id: string; nama: string; nota: string | null; dicipta: string; papar: boolean }>(
    `SELECT m.syarikat_id, s.nama, m.nota, m.dicipta, s.papar_kepada_mnc AS papar FROM minat m JOIN syarikat s ON s.id = m.syarikat_id WHERE m.keperluan_id = $1 ORDER BY m.dicipta DESC`, [id]) : [];
  const minatSet = new Set(minat.map((m) => m.syarikat_id));

  const layak = padanan.filter((x) => x.r.status === 'Layak').length, hampir = padanan.filter((x) => x.r.status === 'Hampir layak').length;
  return (
    <>
      <KepalaHalaman
        kembali={{ href: '/keperluan/', label: 'Kembali ke Keperluan MNC' }}
        kecil={<span className="inline-flex items-center gap-2">{k.mnc}</span>}
        tajuk={k.tajuk}
        keterangan={<span className="inline-flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5"><span className={`size-2 rounded-full ${k.status === 'Dibuka' ? 'bg-[#3ddc97]' : 'bg-[#ff7a6b]'}`} />{k.status}</span>
          <span>Diterbitkan {tarikhMs(k.dicipta)}</span>
          {k.tarikh_tutup && <span>Tutup {tarikhMs(k.tarikh_tutup)}</span>}
          {k.sumber === 'Contoh' && <span className="rounded-full bg-white/12 px-2 py-0.5 text-[11.5px] font-semibold">Data contoh</span>}
          {k.sumber === 'Soal selidik' && <span className="rounded-full bg-white/12 px-2 py-0.5 text-[11.5px] font-semibold">Soal selidik</span>}
        </span>}
        tindakan={(pentadbir || pemilik) && (
          <form action={togolKeperluan}><input type="hidden" name="id" value={k.id} />
            <button className={cls.terang}>{k.status === 'Dibuka' ? 'Tutup keperluan' : 'Buka semula keperluan'}</button></form>
        )}
      />
      <main className={cls.halaman}>
        <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
          <section className={`${cls.kad} self-start`}>
            <div className="flex items-center gap-3">
              <Avatar nama={k.mnc} saiz={44} />
              <div><div className="text-[14px] font-bold text-navy">{k.mnc}</div><div className="text-[12px] text-ink-2">Syarikat multinasional · JS-SEZ</div></div>
            </div>
            <dl className="mt-5 space-y-4 text-[13.5px]">
              <div><dt className="text-[11.5px] font-semibold tracking-wide text-ink-2 uppercase">Kategori bekalan</dt><dd className="mt-1.5">{k.kategori.map((x) => <Pil key={x} nada="jenama">{label(KATEGORI, x)}</Pil>)}</dd></div>
              {k.jenis_bahan.length > 0 && <div><dt className="text-[11.5px] font-semibold tracking-wide text-ink-2 uppercase">Jenis bahan</dt><dd className="mt-1">{k.jenis_bahan.join(', ')}</dd></div>}
              <div><dt className="text-[11.5px] font-semibold tracking-wide text-ink-2 uppercase">Sijil wajib</dt><dd className="mt-1.5">{k.sijil_wajib.length ? k.sijil_wajib.map((x) => <Pil key={x} nada="info">{label(SIJIL, x)}</Pil>) : <span className="text-ink-2">Tiada dinyatakan</span>}</dd></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#f6f8fc] p-3 ring-1 ring-line"><dt className="text-[11px] font-semibold text-ink-2 uppercase">Kuantiti</dt><dd className="mt-0.5 font-semibold">{k.kuantiti ?? '–'}</dd></div>
                <div className="rounded-xl bg-[#f6f8fc] p-3 ring-1 ring-line"><dt className="text-[11px] font-semibold text-ink-2 uppercase">Tarikh tutup</dt><dd className="mt-0.5 font-semibold">{tarikhMs(k.tarikh_tutup)}</dd></div>
              </div>
            </dl>
            {k.keterangan && <div className="mt-5 border-t border-line pt-4"><div className="text-[11.5px] font-semibold tracking-wide text-ink-2 uppercase">Spesifikasi dan keterangan</div><p className="mt-1.5 text-[13.5px] leading-relaxed whitespace-pre-line">{k.keterangan}</p></div>}
          </section>

          <div className="space-y-5">
            {sesi.p === 'syarikat' && (
              <section className={cls.kad}>
                <h2 className={cls.h2}>Padanan dengan profil anda</h2>
                {!saya || saya.kategori.length === 0 ? (
                  <div className="mt-3"><Notis nada="amaran">Lengkapkan kategori bekalan dalam <Link className={cls.pautan} href="/profil/">profil anda</Link> untuk melihat padanan.</Notis></div>
                ) : r ? (
                  <div className="mt-4 flex flex-wrap items-start gap-5">
                    <CincinSkor skor={r.skor} status={r.status} saiz={88} />
                    <div className="min-w-0 flex-1 space-y-2 text-[13px]">
                      <Pil nada={nadaStatus(r.status)}>{r.status}</Pil>
                      <div><span className="text-ink-2">Kategori sepadan:</span> {r.kategori.map((x) => <Pil key={x} nada="jenama">{label(KATEGORI, x)}</Pil>)}</div>
                      {r.dipegang.length > 0 && <div><span className="text-ink-2">Sijil dipegang:</span> {r.dipegang.map((x) => <Pil key={x} nada="ok">{label(SIJIL, x)}</Pil>)}</div>}
                      {r.jurang.length > 0 && <div><span className="text-ink-2">Sijil yang perlu diperoleh:</span> {r.jurang.map((x) => <Pil key={x} nada="bahaya">{label(SIJIL, x)}</Pil>)}</div>}
                      {r.perluSemak.length > 0 && <div><span className="text-ink-2">Akan disemak oleh MNC:</span> {r.perluSemak.map((x) => <Pil key={x} nada="info">{label(SIJIL, x)}</Pil>)}</div>}
                    </div>
                  </div>
                ) : <p className="mt-2 text-[13px] text-ink-2">Kategori bekalan anda tidak sepadan dengan keperluan ini.</p>}
                {saya && k.status === 'Dibuka' && (
                  <form action={togolMinat} className="mt-5 space-y-2 border-t border-line pt-4"><input type="hidden" name="id" value={k.id} />
                    {!minatSaya && <textarea name="nota" rows={2} maxLength={500} placeholder="Nota ringkas kepada MNC dan BPENJ (pilihan)" className={cls.input} />}
                    <button className={minatSaya ? cls.butang : cls.utama}><Ikon n="hati" saiz={15} />{minatSaya ? 'Tarik balik minat' : 'Nyatakan minat'}</button>
                    {!saya.papar_kepada_mnc && <p className={cls.bantuan}>Profil anda belum dibenarkan untuk dipaparkan kepada MNC. MNC hanya akan nampak nama syarikat anda dalam senarai minat. Ubah tetapan ini di <Link className={cls.pautan} href="/profil/">profil</Link>.</p>}
                  </form>
                )}
              </section>
            )}

            {(pentadbir || pemilik) && <>
              <div className="grid grid-cols-3 gap-3">
                {[[layak, 'pembekal layak', 'text-[#157347]'], [hampir, 'hampir layak', 'text-[#b7791f]'], [minat.length, 'menyatakan minat', 'text-biru']].map(([n, l, w]) => (
                  <div key={String(l)} className="rounded-2xl border border-line bg-white p-4 shadow-kad"><div className={`tnum text-[26px] font-extrabold ${w}`}>{n}</div><div className="text-[12.5px] text-ink-2">{l}</div></div>
                ))}
              </div>
              <section className={cls.kad}>
                <h2 className={cls.h2}>Pembekal yang menyatakan minat ({minat.length})</h2>
                {minat.length ? (
                  <ul className="mt-3 divide-y divide-line text-[13px]">{minat.map((m) => (
                    <li key={m.syarikat_id} className="flex gap-3 py-3"><Avatar nama={m.nama} saiz={32} /><div><b className="text-navy">{m.nama}</b> <span className="text-ink-2">· {tarikhMs(m.dicipta)}</span>{m.nota && <div className="mt-0.5 text-ink-2">“{m.nota}”</div>}</div></li>
                  ))}</ul>
                ) : <p className="mt-2 text-[13px] text-ink-2">Belum ada.</p>}
                {pemilik && <p className={`${cls.bantuan} mt-3`}>Untuk berhubung dengan pembekal, hubungi pentadbir BPENJ. Maklumat hubungan pembekal tidak dipaparkan secara terus (FR-15).</p>}
              </section>
              <section className={cls.kad}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className={cls.h2}>Pembekal yang sepadan ({padanan.length})</h2>
                  <span className={cls.bantuan}>Disusun mengikut skor padanan.{pemilik ? ' Hanya pembekal yang bersetuju profil dipaparkan kepada MNC.' : ''}</span>
                </div>
                <div className="mt-4 space-y-2.5">
                  {padanan.map(({ s, r }) => (
                    <div key={s.id} className="flex items-start gap-4 rounded-xl border border-line p-3.5 text-[13px] transition hover:border-[#c7d6ea] hover:bg-[#fafcff]">
                      <CincinSkor skor={r.skor} status={r.status} saiz={48} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          {pentadbir ? <Link className="text-[14px] font-bold text-navy hover:text-biru" href={`/pentadbir/syarikat/${encodeURIComponent(s.id)}/`}>{s.nama}</Link> : <b className="text-[14px] text-navy">{s.nama}</b>}
                          <Pil nada={nadaStatus(r.status)}>{r.status}</Pil>
                          {minatSet.has(s.id) && <Pil nada="info">berminat</Pil>}
                          {s.id.includes('-CONTOH-') && <Pil nada="contoh">Contoh</Pil>}
                          {pentadbir && !s.papar_kepada_mnc && <Pil nada="bahaya" tajuk="Tidak dipaparkan kepada MNC">tiada persetujuan</Pil>}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-x-3 text-[12px] text-ink-2">
                          <span>{s.negeri ?? 'Negeri tidak dinyatakan'}</span>{s.saiz && <span>{s.saiz}</span>}
                          {s.kelas_kesediaan && <span className={nadaKelas(s.kelas_kesediaan) === 'ok' ? 'font-semibold text-[#157347]' : ''}>{s.kelas_kesediaan}</span>}
                          {s.tahap_pengesahan > 0 && <span>{TAHAP[s.tahap_pengesahan]}</span>}
                        </div>
                        {s.produk && <div className="mt-1 text-ink-2">{s.produk.slice(0, 200)}{s.produk.length > 200 ? '…' : ''}</div>}
                        {(r.dipegang.length > 0 || r.jurang.length > 0) && <div className="mt-1.5">{r.dipegang.map((x) => <Pil key={x} nada="ok">✓ {label(SIJIL, x)}</Pil>)}{r.jurang.map((x) => <Pil key={x} nada="bahaya" tajuk="Jurang">✕ {label(SIJIL, x)}</Pil>)}</div>}
                      </div>
                    </div>
                  ))}
                  {!padanan.length && <Kosong tajuk="Tiada pembekal sepadan buat masa ini" />}
                </div>
              </section>
            </>}
          </div>
        </div>
      </main>
    </>
  );
}
