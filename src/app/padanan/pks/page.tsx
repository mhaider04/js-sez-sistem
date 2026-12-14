import type { Metadata } from 'next';
import Link from 'next/link';
import {
  satuProfil, semakSijil, semuaMinat, semuaTender, senaraiProfil, sijilAktif, sijilProfil, statusTender, tarikhBM,
  type Profil, type Tender,
} from '@/lib/profil';
import { Kad, Kosong, Pil, butangBahaya, butangKedua, butangUtama, kelasInput } from '@/components/ProfilUI';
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

export default async function PaparanPks({ searchParams }: { searchParams: Promise<{ pks?: string; minat?: string }> }) {
  const sp = await searchParams;
  const profil = await senaraiProfil();
  const pks = profil.filter((p) => p.jenis === 'pks');
  const id = Number(sp.pks);
  const saya = Number.isInteger(id) ? await satuProfil(id) : undefined;

  if (!saya || saya.jenis !== 'pks') {
    return (
      <main className="mx-auto max-w-[760px] px-4 py-10 sm:px-6">
        <h1 className="text-[22px] font-bold text-navy">Paparan PKS</h1>
        <p className="mt-1 mb-5 text-[14px] text-ink-2">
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
  const dibuka = tender
    .filter((t) => statusTender(t).teks === 'Dibuka')
    .map((t) => ({ t, ...kelas(t) }))
    .sort((a, b) => a.tahap - b.tahap || (a.t.tarikh_tutup ?? '9').localeCompare(b.t.tarikh_tutup ?? '9'));
  const bilLengkap = dibuka.filter((x) => x.tahap === 0).length;

  const katSaya = new Set(saya.kategori);
  const keperluan = profil
    .filter((p) => p.jenis === 'mnc')
    .map((m) => {
      const s = semakSijil(m.keperluan_sijil, sijil);
      const kat = m.kategori.filter((k) => katSaya.has(k));
      return { m, s, kat };
    })
    .sort((a, b) => b.kat.length - a.kat.length || Number(b.s.lengkap) - Number(a.s.lengkap) || a.m.nama.localeCompare(b.m.nama));

  const LABEL = [
    { teks: 'Sijil wajib dipenuhi', nada: 'ok' as const },
    { teks: 'Hampir sepadan', nada: 'amaran' as const },
    { teks: 'Sijil wajib belum dipenuhi', nada: 'bahaya' as const },
  ];

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
      <div className="mb-5 grid gap-4 rounded-xl border border-line bg-white p-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold tracking-wide text-[#0b5d6b] uppercase">Paparan PKS (simulasi)</p>
          <h1 className="mt-0.5 text-[22px] font-bold break-words text-navy">{saya.nama}</h1>
          <p className="mt-0.5 text-[13px] text-ink-2">{[saya.sektor, saya.lokasi || saya.negeri, saya.saiz].filter(Boolean).join(' · ')}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <span className="mr-1 text-[12.5px] text-ink-2">Sijil sah:</span>
            {aktif.length ? aktif.map((s) => <Pil key={s.id} nada="ok">{s.jenis}</Pil>) : <span className="text-[12.5px] text-ink-2">belum ada</span>}
            <Link href={`/padanan/profil/${saya.id}/#sijil`} className="ml-1 text-[12.5px] font-medium text-[#257de0] hover:underline">Kemas kini profil & sijil</Link>
          </div>
        </div>
        <div className="min-w-0 self-center"><PilihPks pks={pks} pilih={saya} /></div>
      </div>

      {sp.minat === '1' && <p className="mb-4 rounded-lg bg-[#e5f4ec] px-4 py-2.5 text-[13.5px] text-[#1f7a4d]">Minat dihantar. MNC boleh melihatnya pada halaman tender.</p>}
      {sp.minat === '0' && <p role="alert" className="mb-4 rounded-lg bg-[#fbe9e6] px-4 py-2.5 text-[13.5px] text-[#a33a2b]">Tender ini tidak lagi dibuka.</p>}

      <div className="mb-5 grid grid-cols-3 gap-3">
        {[
          [dibuka.length, 'tender dibuka'],
          [bilLengkap, 'memenuhi sijil wajib'],
          [minatSaya.size, 'minat dinyatakan'],
        ].map(([n, l]) => (
          <div key={l} className="rounded-xl border border-line bg-white px-4 py-3">
            <div className="text-[24px] font-bold text-navy tnum">{n}</div>
            <div className="text-[12.5px] text-ink-2">{l}</div>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Kad tajuk="Tender dibuka oleh MNC">
          <p className="mb-3 text-[12.5px] text-ink-2">Semakan sijil sahaja (padanan potensi). Anda boleh menyatakan minat walaupun sijil belum lengkap; keputusan memilih pembekal kekal pada MNC.</p>
          {dibuka.length === 0 ? (
            <Kosong>Belum ada tender dibuka. MNC membuka tender di tab Paparan MNC.</Kosong>
          ) : (
            <ul className="grid gap-3">
              {dibuka.map(({ t, s, tahap }) => {
                const m = minatSaya.get(t.id);
                return (
                  <li key={t.id} id={`t${t.id}`} className="scroll-mt-28 rounded-lg border border-line p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="min-w-0 text-[15px] font-semibold break-words">{t.tajuk}</span>
                      {t.sijil_wajib.length > 0 && <Pil nada={LABEL[tahap].nada}>{LABEL[tahap].teks}</Pil>}
                      {m && <Pil nada="info">Minat dinyatakan</Pil>}
                    </div>
                    <div className="mt-1 text-[12.5px] text-ink-2">
                      {[t.mnc, t.kuantiti, t.lokasi, t.tarikh_tutup && `tutup ${tarikhBM(t.tarikh_tutup)}`].filter(Boolean).join(' · ')}
                    </div>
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

        <Kad tajuk={`Keperluan umum MNC (${keperluan.length})`}>
          <p className="mb-3 text-[12.5px] text-ink-2">
            Senarai MNC dan keperluan pembekal mereka, disusun mengikut kategori bekalan yang sama dengan profil {saya.nama}.
          </p>
          <ul className="max-h-[110vh] divide-y divide-line overflow-y-auto pr-1">
            {keperluan.map(({ m, s, kat }) => (
              <li key={m.id} className="py-3">
                <Link href={`/padanan/profil/${m.id}/`} className="text-[14px] font-semibold break-words text-ink hover:text-[#257de0]">{m.nama}</Link>
                <div className="text-[12.5px] text-ink-2">{[m.sektor, m.lokasi].filter(Boolean).join(' · ')}</div>
                <div className="mt-1.5 flex flex-wrap gap-1 text-[12px]">
                  {kat.length ? kat.map((k) => <Pil key={k} nada="info">{k}</Pil>) : <span className="text-ink-2">Tiada kategori bekalan yang sama</span>}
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
