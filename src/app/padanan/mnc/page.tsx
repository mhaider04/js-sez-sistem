import type { Metadata } from 'next';
import Link from 'next/link';
import {
  satuProfil, semakSijil, semuaMinat, semuaSijil, semuaTender, senaraiProfil, statusTender, tarikhBM, tenderBerkaitan,
  type Profil, type Tender,
} from '@/lib/profil';
import { Kad, Kosong, LabelContoh, Pil, Sepanduk, butangKedua, butangUtama, kelasInput } from '@/components/ProfilUI';
import BorangTender from '@/components/BorangTender';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Paparan MNC · Sistem Rantaian Bekalan JS-SEZ' };

function PilihMnc({ mnc, pilih }: { mnc: Profil[]; pilih?: Profil }) {
  return (
    <form className="flex flex-col gap-2">
      <label htmlFor="pilih-mnc" className="label-kecil text-ink-2">{pilih ? 'Tukar MNC' : 'Masuk sebagai MNC'}</label>
      <select id="pilih-mnc" name="mnc" required defaultValue={pilih?.id ?? ''} className={kelasInput}>
        <option value="" disabled>Pilih MNC</option>
        {mnc.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
      </select>
      <button className={`${pilih ? butangKedua : butangUtama} shrink-0 !py-2`}>{pilih ? 'Tukar' : 'Masuk'}</button>
    </form>
  );
}

type Cari = { mnc?: string; buka?: string; ralat?: string; padam?: string };

export default async function PaparanMnc({ searchParams }: { searchParams: Promise<Cari> }) {
  const sp = await searchParams;
  const profil = await senaraiProfil();
  const mnc = profil.filter((p) => p.jenis === 'mnc');
  const id = Number(sp.mnc);
  const saya = Number.isInteger(id) ? await satuProfil(id) : undefined;

  if (!saya || saya.jenis !== 'mnc') {
    return (
      <main className="mx-auto max-w-[900px] px-4 py-8 sm:px-6">
        <Sepanduk label="Paparan MNC · simulasi" tajuk="Tender dan calon pembekal untuk MNC"
          sub={<>Pilih satu daripada {mnc.length} MNC untuk melihat profilnya, membuka tender atas nama syarikat itu, dan menyemak calon PKS serta PKS yang menyatakan minat.</>} />
        <Kad><PilihMnc mnc={mnc} /></Kad>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px]">
          <Link href="/padanan/profil/#tambah" className="font-semibold text-navy underline-offset-4 hover:underline">MNC tiada dalam senarai? Tambah profil</Link>
          <Link href="/padanan/tender/" className="font-semibold text-navy underline-offset-4 hover:underline">Lihat tender semua MNC</Link>
        </p>
      </main>
    );
  }

  const [semua, sijil, minat] = await Promise.all([semuaTender(), semuaSijil(), semuaMinat()]);
  const pks = profil.filter((p) => p.jenis === 'pks').map((p) => ({ p, sijil: sijil.filter((s) => s.profil_id === p.id) }));
  const tender = semua.filter((t) => t.profil_id === saya.id);
  const dibuka = tender.filter((t) => statusTender(t).teks === 'Dibuka');
  const lain = tender.filter((t) => statusTender(t).teks !== 'Dibuka');
  const minatTender = (t: Tender) => minat.filter((m) => m.tender_id === t.id);
  const bilMinat = tender.reduce((n, t) => n + minatTender(t).length, 0);
  const bilCalon = (t: Tender) => pks.filter((x) => tenderBerkaitan(t, x.p.kategori) && semakSijil(t.sijil_wajib, x.sijil).lengkap).length;

  const katSaya = new Set(saya.kategori);
  const berkaitan = pks
    .map((x) => ({ p: x.p, s: semakSijil(saya.keperluan_sijil, x.sijil), kat: x.p.kategori.filter((k) => katSaya.has(k)) }))
    .filter((x) => x.kat.length > 0)
    .sort((a, b) => b.s.dipenuhi.length - a.s.dipenuhi.length || b.kat.length - a.kat.length || a.p.nama.localeCompare(b.p.nama));

  const sendiri = `/padanan/mnc/?mnc=${saya.id}`;
  const borang = !!sp.buka || !!sp.ralat;

  const Kartu = ({ t }: { t: Tender }) => {
    const st = statusTender(t);
    const m = minatTender(t);
    return (
      <li className="rounded-md border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
          <span className="min-w-0 basis-full text-[17px] leading-snug font-semibold break-words sm:flex-1 sm:basis-0">{t.tajuk}</span>
          <span className="flex shrink-0 flex-wrap items-center gap-1.5">
            {t.contoh && <LabelContoh />}
            <Pil nada={st.nada}>{st.teks}</Pil>
          </span>
        </div>
        <div className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{[t.lokasi, t.kuantiti].filter(Boolean).join(' · ')}</div>
        {t.tarikh_tutup && <div className="mt-0.5 text-[13.5px] text-ink-2">tutup {tarikhBM(t.tarikh_tutup)}</div>}
        {(t.kategori.length > 0 || t.sijil_wajib.length > 0) && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            {t.kategori.map((x) => <Pil key={x}>{x}</Pil>)}
            {t.sijil_wajib.map((x) => <Pil key={x} nada="info">{x}</Pil>)}
          </div>
        )}
        {m.length > 0 && (
          <div className="mt-4 border-t border-line pt-4">
            <p className="label-kecil mb-2 text-ink-2">PKS yang menyatakan minat</p>
            <ul className="grid gap-2">
              {m.map((x) => {
                const s = semakSijil(t.sijil_wajib, sijil.filter((y) => y.profil_id === x.pks_id));
                return (
                  <li key={x.id} className="text-[13.5px]">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <Link href={`/padanan/profil/${x.pks_id}/`} className="min-w-0 font-semibold break-words text-navy hover:underline">{x.pks}</Link>
                      {t.sijil_wajib.length > 0 && (
                        <Pil nada={s.lengkap ? 'ok' : s.dipenuhi.length ? 'amaran' : 'bahaya'}>
                          {s.lengkap ? 'Sijil wajib dipenuhi' : s.dipenuhi.length ? 'Hampir sepadan' : 'Sijil wajib belum dipenuhi'}
                        </Pil>
                      )}
                    </span>
                    {x.nota && <span className="mt-0.5 block break-words text-ink-2">“{x.nota}”</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line pt-4">
          <span className="text-[13.5px] font-semibold">{bilCalon(t)} calon PKS · {m.length} minat</span>
          <Link href={`/padanan/tender/${t.id}/?mnc=${saya.id}`} className={butangKedua}>Lihat calon & urus tender</Link>
        </div>
      </li>
    );
  };

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8">
      {sp.padam && <p className="mb-4 rounded-md bg-selat-muda px-4 py-3 text-[13.5px] font-semibold text-selat-gelap">Tender dipadam.</p>}

      <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside id="profil-mnc" className="order-2 grid min-w-0 scroll-mt-28 gap-5 lg:order-1">
          <section className="rounded-md border border-line bg-white p-5">
            <p className="label-kecil text-ink-2">Anda melihat sebagai MNC ini</p>
            <h1 className="mt-1 text-[20px] leading-snug break-words">{saya.nama}</h1>
            <p className="label-kecil mt-1 text-ink-2">{[saya.sektor, saya.lokasi || saya.negeri].filter(Boolean).join(' · ')}</p>
            <Link href={`/padanan/profil/${saya.id}/`} className={`${butangKedua} mt-4 w-full`}>Kemas kini profil & keperluan</Link>

            <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-4">
              {[
                [dibuka.length, 'tender dibuka'],
                [bilMinat, 'minat PKS'],
                [berkaitan.length, 'PKS sekategori'],
              ].map(([n, l]) => (
                <div key={l} className="flex min-w-0 flex-col-reverse justify-end">
                  <dt className="mt-1 text-[12.5px] leading-tight text-ink-2">{l}</dt>
                  <dd className="text-[24px] leading-none font-semibold">{n}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 border-t border-line pt-4">
              {saya.perihal && <p className="mb-4 text-[13px] leading-relaxed break-words whitespace-pre-line">{saya.perihal}</p>}
              <p className="label-kecil mb-2 text-ink-2">Kategori bekalan diperlukan</p>
              <div className="flex flex-wrap gap-1">
                {saya.kategori.length ? saya.kategori.map((k) => <Pil key={k}>{k}</Pil>) : <span className="text-[12.5px] text-ink-2">Belum dinyatakan</span>}
              </div>
              <p className="label-kecil mt-4 mb-2 text-ink-2">Sijil disyaratkan kepada pembekal</p>
              <div className="flex flex-wrap gap-1">
                {saya.keperluan_sijil.length ? saya.keperluan_sijil.map((k) => <Pil key={k} nada="info">{k}</Pil>) : <span className="text-[12.5px] text-ink-2">Belum dinyatakan</span>}
              </div>
              {saya.keperluan_lain && (
                <>
                  <p className="label-kecil mt-4 mb-1 text-ink-2">Keperluan lain</p>
                  <p className="text-[13px] leading-relaxed break-words whitespace-pre-line">{saya.keperluan_lain}</p>
                </>
              )}
            </div>
          </section>

          <section className="rounded-md border border-line bg-white p-5"><PilihMnc mnc={mnc} pilih={saya} /></section>

          <section className="rounded-md border border-line bg-white p-5">
            <h2 className="text-[16px]">PKS dalam kategori anda</h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-2">{berkaitan.length} PKS menawarkan sekurang-kurangnya satu kategori yang diperlukan. Semakan sijil ialah padanan potensi, bukan pengesahan kelayakan.</p>
            <ul className="mt-3 max-h-[560px] divide-y divide-line overflow-y-auto pr-1">
              {berkaitan.map(({ p, s, kat }) => (
                <li key={p.id} className="py-3">
                  <Link href={`/padanan/profil/${p.id}/`} className="text-[14px] font-semibold break-words text-navy hover:underline">{p.nama}</Link>
                  <div className="text-[12px] text-ink-2">{[p.sektor, p.lokasi || p.negeri].filter(Boolean).join(' · ')}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1">{kat.map((k) => <Pil key={k}>{k}</Pil>)}</div>
                  {saya.keperluan_sijil.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {s.dipenuhi.map((x) => <Pil key={x} nada="ok">✓ {x}</Pil>)}
                      {s.kurang.map((x) => <Pil key={x} nada="bahaya">✗ {x}</Pil>)}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </aside>

        <div className="order-1 min-w-0 lg:order-2">
          <a href="#profil-mnc" className="mb-4 flex items-center gap-3 rounded-md border border-line bg-white p-3 lg:hidden">
            <span className="min-w-0 flex-1"><span className="label-kecil block text-ink-2">Anda melihat sebagai</span><span className="block truncate text-[14px] font-semibold text-navy">{saya.nama}</span></span>
            <span className="shrink-0 text-[12px] font-semibold text-navy-2">Profil & tukar</span>
          </a>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="min-w-0">
              <h2 className="text-[26px] leading-tight sm:text-[30px]">Tender saya</h2>
              <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-2">
                Tender yang dibuka oleh syarikat ini sahaja. PKS dalam kategori yang dipilih akan melihatnya dan boleh menyatakan minat.
              </p>
            </div>
            {!borang && <Link href={`${sendiri}&buka=1#buka`} className={butangUtama}>Buka tender baharu</Link>}
          </div>

          {borang && (
            <div className="mb-5">
              <Kad tajuk="Buka tender baharu" id="buka" tindakan={<Link href={sendiri} className={butangKedua}>Batal</Link>}>
                {sp.ralat === 'tajuk' && <p role="alert" className="mb-3 text-[13px] text-[#a13325]">Sila isi produk atau barangan yang diperlukan.</p>}
                <p className="mb-4 text-[13px] text-ink-2">
                  Dibuka atas nama <span className="font-semibold text-ink">{saya.nama}</span>.
                  {saya.keperluan_sijil.length > 0 && ' Sijil wajib diisi awal daripada keperluan dalam profil; ubah jika perlu.'}
                </p>
                <BorangTender mnc={saya} />
              </Kad>
            </div>
          )}

          {dibuka.length > 0 ? (
            <ul className="grid gap-4">{dibuka.map((t) => <Kartu key={t.id} t={t} />)}</ul>
          ) : (
            <Kosong>Syarikat ini belum mempunyai tender yang dibuka.</Kosong>
          )}
          {lain.length > 0 && (
            <>
              <h3 className="mt-8 mb-3 text-[18px] font-semibold">Ditutup / tamat tempoh ({lain.length})</h3>
              <ul className="grid gap-4">{lain.map((t) => <Kartu key={t.id} t={t} />)}</ul>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
