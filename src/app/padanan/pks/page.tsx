import type { Metadata } from 'next';
import Link from 'next/link';
import {
  hariIni, kategoriSama, satuProfil, semakSijil, semuaMinat, semuaTender, senaraiProfil, sijilAktif, sijilProfil, statusTender, tarikhBM, tenderBerkaitan,
  type Profil, type Tender,
} from '@/lib/profil';
import { Kad, Kosong, LabelContoh, Pil, butangBahaya, butangKedua, butangUtama, kelasInput } from '@/components/ProfilUI';
import { nyatakanMinat, tarikMinat } from '../profil/tindakan';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Paparan PKS · Sistem Rantaian Bekalan JS-SEZ' };

function PilihPks({ pks, pilih }: { pks: Profil[]; pilih?: Profil }) {
  return (
    <form className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <label htmlFor="pks" className="shrink-0 text-[13px] font-medium">{pilih ? 'Tukar PKS' : 'Masuk sebagai PKS'}</label>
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
      <main className="mx-auto max-w-[760px] px-4 py-10 sm:px-6">
        <h1 className="text-[28px] leading-[1.1] text-navy sm:text-[34px]">Paparan PKS</h1>
        <p className="mt-2 mb-6 text-[15px] leading-relaxed text-ink-2">
          Simulasi dari sisi PKS: pilih satu daripada {pks.length} PKS untuk melihat tender dan keperluan MNC, semakan sijil syarikat itu, dan menyatakan minat pada tender.
        </p>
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

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
      <div className="mb-5 grid gap-4 rounded-2xl border border-line border-l-[5px] border-l-selat bg-white p-5 sm:p-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <p className="inline-flex rounded-full bg-selat-muda px-2.5 py-0.5 text-[12px] font-medium text-selat-gelap">Anda melihat sebagai PKS ini (simulasi)</p>
          <h1 className="mt-2 text-[26px] leading-[1.15] break-words text-navy sm:text-[30px]">{saya.nama}</h1>
          <p className="mt-0.5 text-[13px] text-ink-2">{[saya.sektor, saya.lokasi || saya.negeri, saya.saiz].filter(Boolean).join(' · ')}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <span className="mr-1 text-[12.5px] text-ink-2">Sijil sah:</span>
            {aktif.length ? aktif.map((s) => <Pil key={s.id} nada="ok">{s.jenis}</Pil>) : <span className="text-[12.5px] text-ink-2">belum ada</span>}
            <Link href={`/padanan/profil/${saya.id}/#sijil`} className="ml-1 text-[12.5px] font-medium text-selat hover:underline">Kemas kini profil & sijil</Link>
          </div>
        </div>
        <div className="min-w-0 self-center"><PilihPks pks={pks} pilih={saya} /></div>
      </div>

      {sp.minat === '1' && <p className="mb-4 rounded-xl bg-selat-muda px-4 py-2.5 text-[13.5px] text-selat-gelap">Minat dihantar. MNC boleh melihatnya pada halaman tender.</p>}
      {sp.minat === '0' && <p role="alert" className="mb-4 rounded-xl bg-[#fbe9e6] px-4 py-2.5 text-[13.5px] text-[#a3352a]">Tender ini tidak lagi dibuka.</p>}

      <div className="mb-5 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
        {[
          [berkaitan.length, 'tender berkaitan dibuka'],
          [bilLengkap, 'memenuhi sijil wajib'],
          [minatSaya.size, 'minat dinyatakan'],
        ].map(([n, l]) => (
          <div key={l} className="min-w-0 bg-white px-4 py-4 sm:px-5">
            <div className="font-display tnum text-[30px] leading-none font-bold text-navy sm:text-[38px]">{n}</div>
            <div className="mt-1.5 text-[12.5px] text-ink-2">{l}</div>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Kad tajuk={`Tender berkaitan (${ditapis.length}${adaPenapis ? ` daripada ${berkaitan.length}` : ''})`}>
          <p className="mb-3 text-[12.5px] text-ink-2">
            Hanya tender dalam kategori bekalan {saya.nama} dipaparkan
            {saya.kategori.length ? <>: {saya.kategori.join(', ')}.</> : '. Profil ini belum ada kategori bekalan.'}{' '}
            Semakan sijil ialah padanan potensi; anda boleh menyatakan minat walaupun sijil belum lengkap.
          </p>
          <form className="mb-4 grid gap-2 rounded-xl bg-kabus p-3 sm:grid-cols-2 lg:grid-cols-3" role="search" aria-label="Tapis tender">
            <input type="hidden" name="pks" value={saya.id} />
            <input name="cari" defaultValue={sp.cari} placeholder="Cari tajuk, MNC atau spesifikasi" aria-label="Cari tender" className={`${kelasInput} sm:col-span-2 lg:col-span-3`} />
            <select name="kat" defaultValue={sp.kat ?? ''} aria-label="Kategori" className={kelasInput}>
              <option value="">Semua kategori saya</option>
              {saya.kategori.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
            <select name="sijil" defaultValue={sp.sijil ?? ''} aria-label="Status sijil" className={kelasInput}>
              <option value="">Semua status sijil</option>
              <option value="penuh">Sijil wajib dipenuhi</option>
              <option value="hampir">Hampir sepadan</option>
              <option value="belum">Belum dipenuhi</option>
            </select>
            <select name="tutup" defaultValue={sp.tutup ?? ''} aria-label="Tarikh tutup" className={kelasInput}>
              <option value="">Semua tarikh tutup</option>
              <option value="7">Tutup dalam 7 hari</option>
              <option value="30">Tutup dalam 30 hari</option>
            </select>
            <select name="lokasi" defaultValue={sp.lokasi ?? ''} aria-label="Lokasi" className={`${kelasInput} sm:col-span-2 lg:col-span-2`}>
              <option value="">Semua lokasi</option>
              {lokasiPilihan.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <div className="flex gap-2">
              <button className={`${butangUtama} flex-1 !py-2`}>Tapis</button>
              {adaPenapis && <Link href={`/padanan/pks/?pks=${saya.id}`} className={`${butangKedua} !py-2`}>Set semula</Link>}
            </div>
          </form>
          {tersembunyi > 0 && <p className="mb-3 text-[12.5px] text-ink-2">{tersembunyi} tender lain yang dibuka tidak berkaitan dengan kategori bekalan syarikat ini dan tidak dipaparkan.</p>}
          {berkaitan.length === 0 ? (
            <Kosong>Tiada tender dibuka dalam kategori bekalan syarikat ini. Kemas kini kategori bekalan di profil jika perlu.</Kosong>
          ) : ditapis.length === 0 ? (
            <Kosong>Tiada tender yang sepadan dengan penapis. Cuba set semula penapis.</Kosong>
          ) : (
            <ul className="grid gap-3">
              {ditapis.map(({ t, s, tahap, sama }) => {
                const m = minatSaya.get(t.id);
                return (
                  <li key={t.id} id={`t${t.id}`} className="scroll-mt-32 rounded-lg border border-line p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="min-w-0 text-[15px] font-semibold break-words">{t.tajuk}</span>
                      {t.contoh && <LabelContoh />}
                      {t.sijil_wajib.length > 0 && <Pil nada={LABEL[tahap].nada}>{LABEL[tahap].teks}</Pil>}
                      {m && <Pil nada="info">Minat dinyatakan</Pil>}
                    </div>
                    <div className="mt-1 text-[12.5px] text-ink-2">
                      {[t.mnc, t.kuantiti, t.lokasi, t.tarikh_tutup && `tutup ${tarikhBM(t.tarikh_tutup)}`].filter(Boolean).join(' · ')}
                    </div>
                    {sama.length > 0 && <div className="mt-2 flex flex-wrap gap-1 text-[12px]">{sama.map((k) => <Pil key={k} nada="info">{k}</Pil>)}</div>}
                    {t.sijil_wajib.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1 text-[12.5px]">
                        {s.dipenuhi.map((x) => <Pil key={x} nada="ok">✓ {x}</Pil>)}
                        {s.kurang.map((x) => <Pil key={x} nada="bahaya">✗ {x}</Pil>)}
                      </div>
                    )}
                    {t.penerangan && <p className="mt-2 text-[13px] break-words whitespace-pre-line text-ink">{t.penerangan}</p>}
                    <div className="mt-3 border-t border-line pt-3">
                      {m ? (
                        <div className="flex flex-wrap items-center gap-2 text-[13px]">
                          <span className="text-ink-2">Minat dinyatakan {tarikhBM(m.dicipta)}{m.nota ? `: “${m.nota}”` : ''}</span>
                          <form action={tarikMinat.bind(null, saya.id, t.id)} className="ml-auto">
                            <button className={butangBahaya}>Tarik balik minat</button>
                          </form>
                        </div>
                      ) : (
                        <form action={nyatakanMinat.bind(null, saya.id, t.id)} className="flex flex-col gap-2 sm:flex-row">
                          <input name="nota" maxLength={1000} placeholder="Nota kepada MNC (pilihan): keupayaan, kapasiti, pengalaman" className={kelasInput} aria-label="Nota kepada MNC" />
                          <button className={`${butangUtama} shrink-0`}>Nyatakan minat</button>
                        </form>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Kad>

        <Kad tajuk={`MNC dalam kategori anda (${keperluan.length})`}>
          <p className="mb-3 text-[12.5px] text-ink-2">
            MNC yang memerlukan sekurang-kurangnya satu kategori bekalan yang sama dengan profil {saya.nama}, beserta sijil yang mereka syaratkan.
          </p>
          {keperluan.length === 0 && <Kosong>Tiada MNC dengan kategori bekalan yang sama.</Kosong>}
          <ul className="max-h-[110vh] divide-y divide-line overflow-y-auto pr-1">
            {keperluan.map(({ m, s, kat }) => (
              <li key={m.id} className="py-3">
                <Link href={`/padanan/profil/${m.id}/`} className="text-[14px] font-semibold break-words text-ink hover:text-selat">{m.nama}</Link>
                <div className="text-[12.5px] text-ink-2">{[m.sektor, m.lokasi].filter(Boolean).join(' · ')}</div>
                <div className="mt-1.5 flex flex-wrap gap-1 text-[12px]">
                  {kat.map((k) => <Pil key={k} nada="info">{k}</Pil>)}
                </div>
                {m.keperluan_sijil.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1 text-[12px]">
                    {s.dipenuhi.map((x) => <Pil key={x} nada="ok">✓ {x}</Pil>)}
                    {s.kurang.map((x) => <Pil key={x} nada="bahaya">✗ {x}</Pil>)}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Kad>
      </div>
    </main>
  );
}
