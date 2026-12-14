import type { Metadata } from 'next';
import Link from 'next/link';
import {
  hariIni, kategoriSama, satuProfil, semakSijil, semuaMinat, semuaTender, senaraiProfil, sijilAktif, sijilProfil, statusTender, tarikhBM, tenderBerkaitan,
  type Profil, type Tender,
} from '@/lib/profil';
import { Kad, Kosong, LabelContoh, Pil, Sepanduk, butangBahaya, butangKedua, butangUtama, kelasInput } from '@/components/ProfilUI';
import { nyatakanMinat, tarikMinat } from '../profil/tindakan';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Paparan PKS · Sistem Rantaian Bekalan JS-SEZ' };

function PilihPks({ pks, pilih }: { pks: Profil[]; pilih?: Profil }) {
  return (
    <form className="flex flex-col gap-2">
      <label htmlFor="pks" className="label-kecil text-ink-2">{pilih ? 'Tukar PKS' : 'Masuk sebagai PKS'}</label>
      <select id="pks" name="pks" required defaultValue={pilih?.id ?? ''} className={kelasInput}>
        <option value="" disabled>Pilih PKS</option>
        {pks.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
      </select>
      <button className={`${pilih ? butangKedua : butangUtama} shrink-0 !py-2`}>{pilih ? 'Tukar' : 'Masuk'}</button>
    </form>
  );
}

type Cari = { pks?: string; minat?: string; kat?: string; sijil?: string; tutup?: string; lokasi?: string; cari?: string };

const tambahHari = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

export default async function PaparanPks({ searchParams }: { searchParams: Promise<Cari> }) {
  const sp = await searchParams;
  const profil = await senaraiProfil();
  const pks = profil.filter((p) => p.jenis === 'pks');
  const id = Number(sp.pks);
  const saya = Number.isInteger(id) ? await satuProfil(id) : undefined;

  if (!saya || saya.jenis !== 'pks') {
    return (
      <main className="mx-auto max-w-[900px] px-4 py-8 sm:px-6">
        <Sepanduk label="Paparan PKS · simulasi" tajuk="Peluang tender untuk PKS"
          sub={<>Pilih satu daripada {pks.length} PKS untuk melihat tender MNC dalam kategori bekalannya, semakan sijil syarikat itu, dan menyatakan minat pada tender.</>} />
        <Kad><PilihPks pks={pks} /></Kad>
      </main>
    );
  }

  const [sijil, tender, minat] = await Promise.all([sijilProfil(saya.id), semuaTender(), semuaMinat()]);
  const aktif = sijil.filter(sijilAktif);
  const minatSaya = new Map(minat.filter((m) => m.pks_id === saya.id).map((m) => [m.tender_id, m]));
  const kelas = (t: Tender) => {
    const s = semakSijil(t.sijil_wajib, sijil);
    return { s, tahap: s.lengkap ? 0 : s.dipenuhi.length ? 1 : 2 };
  };
  // Hanya tender yang berkongsi kategori bekalan dengan profil PKS ini dipaparkan.
  const semuaDibuka = tender.filter((t) => statusTender(t).teks === 'Dibuka');
  const berkaitan = semuaDibuka
    .filter((t) => tenderBerkaitan(t, saya.kategori))
    .map((t) => ({ t, ...kelas(t), sama: kategoriSama(t, saya.kategori) }))
    .sort((a, b) => a.tahap - b.tahap || (a.t.tarikh_tutup ?? '9').localeCompare(b.t.tarikh_tutup ?? '9'));
  const tersembunyi = semuaDibuka.length - berkaitan.length;
  const bilLengkap = berkaitan.filter((x) => x.tahap === 0).length;

  // Penapis
  const TAHAP: Record<string, number> = { penuh: 0, hampir: 1, belum: 2 };
  const lokasiPilihan = [...new Set(berkaitan.map((x) => x.t.lokasi).filter((l): l is string => !!l))].sort();
  const kunci = (sp.cari ?? '').trim().toLowerCase();
  const hadTutup = sp.tutup === '7' || sp.tutup === '30' ? tambahHari(Number(sp.tutup)) : null;
  const ditapis = berkaitan.filter(({ t, tahap, sama }) =>
    (!sp.kat || sama.includes(sp.kat))
    && (!(sp.sijil && sp.sijil in TAHAP) || tahap === TAHAP[sp.sijil])
    && (!sp.lokasi || t.lokasi === sp.lokasi)
    && (!hadTutup || (!!t.tarikh_tutup && t.tarikh_tutup >= hariIni() && t.tarikh_tutup <= hadTutup))
    && (!kunci || [t.tajuk, t.penerangan, t.mnc].some((v) => v?.toLowerCase().includes(kunci))));
  const adaPenapis = !!(sp.kat || sp.sijil || sp.lokasi || sp.tutup || kunci);

  const katSaya = new Set(saya.kategori);
  const keperluan = profil
    .filter((p) => p.jenis === 'mnc')
    .map((m) => {
      const s = semakSijil(m.keperluan_sijil, sijil);
      const kat = m.kategori.filter((k) => katSaya.has(k));
      return { m, s, kat };
    })
    .filter((x) => x.kat.length > 0)
    .sort((a, b) => b.kat.length - a.kat.length || Number(b.s.lengkap) - Number(a.s.lengkap) || a.m.nama.localeCompare(b.m.nama));

  const LABEL = [
    { teks: 'Sijil wajib dipenuhi', nada: 'ok' as const },
    { teks: 'Hampir sepadan', nada: 'amaran' as const },
    { teks: 'Sijil wajib belum dipenuhi', nada: 'bahaya' as const },
  ];

  const tapisan = (
    <form className="mb-5 rounded-3xl bg-kren p-4 shadow-[0_16px_34px_-28px_rgb(140_110_0/0.9)] sm:p-5" role="search" aria-label="Tapis tender">
      <input type="hidden" name="pks" value={saya.id} />
      <div className="flex gap-2">
        <input name="cari" defaultValue={sp.cari} placeholder="Cari tajuk, MNC atau spesifikasi" aria-label="Cari tender" className={`${kelasInput} !border-transparent`} />
        <button className={`${butangUtama} shrink-0`}>Tapis</button>
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <select name="kat" defaultValue={sp.kat ?? ''} aria-label="Kategori" className={`${kelasInput} !border-transparent !py-2`}>
          <option value="">Semua kategori saya</option>
          {saya.kategori.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
        <select name="sijil" defaultValue={sp.sijil ?? ''} aria-label="Status sijil" className={`${kelasInput} !border-transparent !py-2`}>
          <option value="">Semua status sijil</option>
          <option value="penuh">Sijil wajib dipenuhi</option>
          <option value="hampir">Hampir sepadan</option>
          <option value="belum">Belum dipenuhi</option>
        </select>
        <select name="tutup" defaultValue={sp.tutup ?? ''} aria-label="Tarikh tutup" className={`${kelasInput} !border-transparent !py-2`}>
          <option value="">Semua tarikh tutup</option>
          <option value="7">Tutup dalam 7 hari</option>
          <option value="30">Tutup dalam 30 hari</option>
        </select>
        <select name="lokasi" defaultValue={sp.lokasi ?? ''} aria-label="Lokasi" className={`${kelasInput} !border-transparent !py-2`}>
          <option value="">Semua lokasi</option>
          {lokasiPilihan.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      {adaPenapis && <Link href={`/padanan/pks/?pks=${saya.id}`} className="mt-2 inline-block text-[12.5px] font-extrabold text-navy underline underline-offset-4">Set semula penapis</Link>}
    </form>
  );

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8">
      {sp.minat === '1' && <p className="mb-4 rounded-2xl bg-selat-muda px-4 py-3 text-[13.5px] font-semibold text-selat-gelap">Minat dihantar. MNC boleh melihatnya pada halaman tender.</p>}
      {sp.minat === '0' && <p role="alert" className="mb-4 rounded-2xl bg-[#fbe9e6] px-4 py-3 text-[13.5px] font-semibold text-[#a3352a]">Tender ini tidak lagi dibuka.</p>}

      <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside id="profil-pks" className="order-2 grid min-w-0 scroll-mt-28 gap-5 lg:order-1">
          <section className="rounded-3xl border border-line bg-white p-6 text-center shadow-[0_14px_34px_-26px_rgb(0_43_91/0.45)]">
            <p className="label-kecil text-ink-2">Anda melihat sebagai PKS ini</p>
            <span className="mx-auto mt-4 grid h-16 w-16 place-items-center rounded-2xl bg-kren text-[20px] font-black text-navy shadow-[0_10px_22px_-12px_rgb(140_110_0/0.9)]">
              {saya.nama.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase()}
            </span>
            <h1 className="mt-3 text-[19px] leading-snug break-words text-navy">{saya.nama}</h1>
            <p className="label-kecil mt-1 !text-[10px] text-ink-2">{[saya.sektor, saya.lokasi || saya.negeri, saya.saiz].filter(Boolean).join(' · ')}</p>
            <Link href={`/padanan/profil/${saya.id}/#sijil`} className={`${butangKedua} mt-4 w-full`}>Kemas kini profil & sijil</Link>

            <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-4">
              {[
                [berkaitan.length, 'tender berkaitan'],
                [bilLengkap, 'sijil dipenuhi'],
                [minatSaya.size, 'minat'],
              ].map(([n, l]) => (
                <div key={l} className="flex min-w-0 flex-col-reverse">
                  <dt className="mt-1 text-[11px] leading-tight font-semibold text-ink-2">{l}</dt>
                  <dd className="tnum text-[26px] leading-none font-black text-navy">{n}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 border-t border-line pt-4 text-left">
              <p className="label-kecil mb-2 text-ink-2">Sijil sah</p>
              <div className="flex flex-wrap gap-1">
                {aktif.length ? aktif.map((s) => <Pil key={s.id} nada="ok">✓ {s.jenis}</Pil>) : <span className="text-[12.5px] text-ink-2">Belum ada</span>}
              </div>
              <p className="label-kecil mt-4 mb-2 text-ink-2">Kategori bekalan</p>
              <div className="flex flex-wrap gap-1">
                {saya.kategori.length ? saya.kategori.map((k) => <Pil key={k} nada="info">{k}</Pil>) : <span className="text-[12.5px] text-ink-2">Belum dinyatakan</span>}
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-white p-5"><PilihPks pks={pks} pilih={saya} /></section>

          <section className="rounded-3xl bg-navy p-6 text-white shadow-[0_20px_40px_-28px_rgb(0_43_91/0.9)]">
            <p className="label-kecil text-kren">MNC dalam kategori anda</p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-white/70">{keperluan.length} MNC memerlukan sekurang-kurangnya satu kategori bekalan yang sama, beserta sijil yang mereka syaratkan.</p>
            {keperluan.length === 0 && <p className="mt-3 text-[13px] text-white/70">Tiada MNC dengan kategori bekalan yang sama.</p>}
            <ul className="mt-3 max-h-[560px] divide-y divide-white/10 overflow-y-auto pr-1">
              {keperluan.map(({ m, s, kat }) => (
                <li key={m.id} className="py-3">
                  <Link href={`/padanan/profil/${m.id}/`} className="text-[14px] font-extrabold break-words text-white hover:text-kren">{m.nama}</Link>
                  <div className="text-[12px] text-white/60">{[m.sektor, m.lokasi].filter(Boolean).join(' · ')}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1 text-[11.5px]">
                    {kat.map((k) => <span key={k} className="rounded-full bg-white/10 px-2 py-0.5 font-semibold text-white/90">{k}</span>)}
                  </div>
                  {m.keperluan_sijil.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1 text-[11.5px] font-semibold">
                      {s.dipenuhi.map((x) => <span key={x} className="rounded-full bg-[#1f8a6c]/30 px-2 py-0.5 text-[#9ff0d3]">✓ {x}</span>)}
                      {s.kurang.map((x) => <span key={x} className="rounded-full bg-[#e0574a]/25 px-2 py-0.5 text-[#ffc2ba]">✗ {x}</span>)}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </aside>

        <div className="order-1 min-w-0 lg:order-2">
          <a href="#profil-pks" className="mb-4 flex items-center gap-3 rounded-2xl border border-line bg-white p-3 lg:hidden">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-kren text-[13px] font-black text-navy">{saya.nama.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase()}</span>
            <span className="min-w-0 flex-1"><span className="label-kecil block !text-[10px] text-ink-2">Anda melihat sebagai</span><span className="block truncate text-[14px] font-extrabold text-navy">{saya.nama}</span></span>
            <span className="shrink-0 text-[12px] font-bold text-navy-2">Profil & tukar</span>
          </a>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div className="min-w-0">
              <h2 className="text-[26px] leading-tight text-navy uppercase sm:text-[30px]">Tender berkaitan</h2>
              <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-2">
                Hanya tender dalam kategori bekalan syarikat ini dipaparkan. Semakan sijil ialah padanan potensi; anda boleh menyatakan minat walaupun sijil belum lengkap.
              </p>
            </div>
            <p data-bil={ditapis.length} className="label-kecil text-ink-2">{ditapis.length}{adaPenapis ? ` daripada ${berkaitan.length}` : ''} tender</p>
          </div>
          {tapisan}
          {tersembunyi > 0 && <p className="mb-3 text-[12.5px] text-ink-2">{tersembunyi} tender lain yang dibuka tidak berkaitan dengan kategori bekalan syarikat ini dan tidak dipaparkan.</p>}
          {berkaitan.length === 0 ? (
            <Kosong>Tiada tender dibuka dalam kategori bekalan syarikat ini. Kemas kini kategori bekalan di profil jika perlu.</Kosong>
          ) : ditapis.length === 0 ? (
            <Kosong>Tiada tender yang sepadan dengan penapis. Cuba set semula penapis.</Kosong>
          ) : (
            <ul className="grid gap-4">
              {ditapis.map(({ t, s, tahap, sama }) => {
                const m = minatSaya.get(t.id);
                return (
                  <li key={t.id} id={`t${t.id}`} className="scroll-mt-32 rounded-3xl border border-line bg-white p-5 shadow-[0_14px_34px_-28px_rgb(0_43_91/0.5)] sm:p-6">
                    <div className="flex gap-4">
                      <span aria-hidden className="hidden h-11 w-11 shrink-0 place-items-center rounded-xl bg-kabus text-navy ring-1 ring-line sm:grid">
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
                          <span className="min-w-0 flex-1 text-[16px] leading-snug font-extrabold break-words text-navy">{t.tajuk}</span>
                          <span className="flex shrink-0 flex-wrap items-center gap-1.5">
                            {t.contoh && <LabelContoh />}
                            {t.sijil_wajib.length > 0 && <Pil nada={LABEL[tahap].nada}>{LABEL[tahap].teks}</Pil>}
                            {m && <Pil nada="info">Minat dinyatakan</Pil>}
                          </span>
                        </div>
                        <div className="label-kecil mt-1 !text-[10.5px] leading-relaxed text-ink-2">{[t.mnc, t.lokasi].filter(Boolean).join(' · ')}</div>
                        <div className="mt-1 text-[12.5px] text-ink-2">{[t.kuantiti, t.tarikh_tutup && `tutup ${tarikhBM(t.tarikh_tutup)}`].filter(Boolean).join(' · ')}</div>
                        {(sama.length > 0 || t.sijil_wajib.length > 0) && (
                          <div className="mt-2.5 flex flex-wrap gap-1 text-[12px]">
                            {sama.map((k) => <Pil key={k} nada="info">{k}</Pil>)}
                            {s.dipenuhi.map((x) => <Pil key={x} nada="ok">✓ {x}</Pil>)}
                            {s.kurang.map((x) => <Pil key={x} nada="bahaya">✗ {x}</Pil>)}
                          </div>
                        )}
                        {t.penerangan && <p className="mt-2.5 text-[13.5px] leading-relaxed break-words whitespace-pre-line text-ink">{t.penerangan}</p>}
                      </div>
                    </div>
                    <div className="mt-4 border-t border-line pt-4">
                      {m ? (
                        <div className="flex flex-wrap items-center gap-2 text-[13px]">
                          <span className="min-w-0 text-ink-2">Minat dinyatakan {tarikhBM(m.dicipta)}{m.nota ? `: “${m.nota}”` : ''}</span>
                          <form action={tarikMinat.bind(null, saya.id, t.id)} className="ml-auto">
                            <button className={butangBahaya}>Tarik balik minat</button>
                          </form>
                        </div>
                      ) : (
                        <form action={nyatakanMinat.bind(null, saya.id, t.id)} className="flex flex-col gap-2 sm:flex-row">
                          <input name="nota" maxLength={1000} placeholder="Nota kepada MNC (pilihan): keupayaan, kapasiti, pengalaman" className={kelasInput} aria-label="Nota kepada MNC" />
                          <button className={`${butangKedua} shrink-0`}>
                            Nyatakan minat
                            <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4 20-7z" /></svg>
                          </button>
                        </form>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
