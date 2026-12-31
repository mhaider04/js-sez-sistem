import type { Metadata } from 'next';
import Link from 'next/link';
import { satuProfil, semakSijil, semuaMinat, semuaSijil, semuaTender, senaraiProfil, statusTender, tarikhBM, tenderBerkaitan, type Tender } from '@/lib/profil';
import { Kad, Kosong, LabelContoh, Pil, Sepanduk, butangBahaya, butangUtama } from '@/components/ProfilUI';
import BorangTender from '@/components/BorangTender';
import { buangTenderContoh } from '../profil/tindakan';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Paparan MNC · Sistem Rantaian Bekalan JS-SEZ' };

const RALAT: Record<string, string> = { mnc: 'Sila pilih MNC yang membuka tender.', tajuk: 'Sila isi produk atau barangan yang diperlukan.' };

export default async function Perolehan({ searchParams }: { searchParams: Promise<{ pks?: string; mnc?: string; ralat?: string }> }) {
  const sp = await searchParams;
  const [tender, profil, sijil, minat] = await Promise.all([semuaTender(), senaraiProfil(), semuaSijil(), semuaMinat()]);
  const bilMinat = (id: number) => minat.filter((m) => m.tender_id === id).length;
  const pks = profil.filter((p) => p.jenis === 'pks');
  const mnc = profil.filter((p) => p.jenis === 'mnc');
  const mncPilih = sp.mnc ? await satuProfil(Number(sp.mnc)) : undefined;
  const pksPilih = undefined as (typeof pks)[number] | undefined;
  const sijilPks = pksPilih ? sijil.filter((s) => s.profil_id === pksPilih.id) : [];
  const bilCalon = (t: Tender) => pks.filter((p) => tenderBerkaitan(t, p.kategori) && semakSijil(t.sijil_wajib, sijil.filter((s) => s.profil_id === p.id)).lengkap).length;
  const dibuka = tender.filter((t) => statusTender(t).teks === 'Dibuka');
  const lain = tender.filter((t) => statusTender(t).teks !== 'Dibuka');
  const bilContoh = tender.filter((t) => t.contoh).length;

  const Baris = ({ t }: { t: Tender }) => {
    const st = statusTender(t);
    const s = pksPilih ? semakSijil(t.sijil_wajib, sijilPks) : null;
    return (
      <li>
        <Link href={`/padanan/tender/${t.id}/`} className="block py-4 transition-colors hover:bg-kabus sm:px-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
              <span className="min-w-0 basis-full text-[16px] sm:flex-1 sm:basis-0 leading-snug font-semibold break-words">{t.tajuk}</span>
              <span className="flex shrink-0 flex-wrap items-center gap-1.5">
                {t.contoh && <LabelContoh />}
                <Pil nada={st.nada}>{st.teks}</Pil>
              </span>
            </div>
            <div className="mt-1 text-[13.5px] leading-relaxed text-ink-2">
              {[t.mnc, t.lokasi].filter(Boolean).join(' · ')}
            </div>
            <div className="mt-0.5 text-[13.5px] text-ink-2">
              {[t.kuantiti, t.tarikh_tutup && `tutup ${tarikhBM(t.tarikh_tutup)}`].filter(Boolean).join(' · ')}
            </div>
            {(t.kategori.length > 0 || t.sijil_wajib.length > 0) && (
              <div className="mt-2.5 flex flex-wrap gap-1">
                {t.kategori.map((x) => <Pil key={x} nada="biasa">{x}</Pil>)}
                {t.sijil_wajib.map((x) => <Pil key={x} nada="info">{x}</Pil>)}
              </div>
            )}
            <div className="mt-2.5 text-[13.5px] font-semibold text-ink">
              {s ? (
                <Pil nada={s.lengkap ? 'ok' : s.dipenuhi.length ? 'amaran' : 'bahaya'}>
                  {s.lengkap ? 'Sijil wajib dipenuhi' : `Kurang: ${s.kurang.join(', ')}`}
                </Pil>
              ) : (
                <>{bilCalon(t)} calon PKS <span className="font-normal text-ink-2">(kategori dan sijil wajib sepadan)</span> · {bilMinat(t.id)} minat</>
              )}
            </div>
          </div>
        </Link>
      </li>
    );
  };

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8">
      <Sepanduk
        label="Paparan MNC · simulasi perolehan"
        tajuk="Tender MNC"
        sub="MNC membuka tender bagi produk atau barangan yang diperlukan, dan melihat calon PKS serta PKS yang menyatakan minat. PKS hanya melihat tender dalam kategori bekalannya."
      >
        <div className="flex flex-wrap items-center gap-6">
          <dl className="flex gap-6">
            {[[dibuka.length, 'dibuka'], [minat.length, 'minat PKS']].map(([n, l]) => (
              <div key={l} className="flex flex-col-reverse">
                <dt className="label-kecil mt-1 text-ink-2">{l}</dt>
                <dd className="text-[28px] leading-none font-semibold">{n}</dd>
              </div>
            ))}
          </dl>
          <a href="#buka" className={butangUtama}>Buka tender baharu</a>
        </div>
      </Sepanduk>

      {bilContoh > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-line bg-white px-5 py-3.5 text-[13.5px]">
          <LabelContoh />
          <span className="min-w-0 basis-full text-ink sm:flex-1 sm:basis-0">
            {bilContoh} tender bertanda ini ialah contoh untuk demo, dibina daripada kategori perolehan, sijil dan zon MNC dalam soal selidik. Ia bukan tender sebenar.
          </span>
          <details className="shrink-0">
            <summary className="cursor-pointer text-[13px] font-semibold text-[#a13325]">Pentadbir: buang semua contoh</summary>
            <form action={buangTenderContoh} className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-[12.5px] text-ink-2">Minat PKS pada tender contoh turut dipadam.</span>
              <button className={butangBahaya}>Ya, buang {bilContoh} tender contoh</button>
            </form>
          </details>
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-5">
          <Kad tajuk={`Tender dibuka (${dibuka.length})`}>
            {dibuka.length ? <ul className="divide-y divide-line border-t border-line">{dibuka.map((t) => <Baris key={t.id} t={t} />)}</ul> : <Kosong>Belum ada tender dibuka. Buka tender pertama melalui borang di sebelah.</Kosong>}
          </Kad>
          {lain.length > 0 && (
            <Kad tajuk={`Ditutup / tamat tempoh (${lain.length})`}>
              <ul className="divide-y divide-line border-t border-line">{lain.map((t) => <Baris key={t.id} t={t} />)}</ul>
            </Kad>
          )}
        </div>

        <div><Kad tajuk="Buka tender baharu" id="buka">
          {sp.ralat && RALAT[sp.ralat] && <p role="alert" className="mb-3 text-[13px] text-[#a13325]">{RALAT[sp.ralat]}</p>}
          {mncPilih?.jenis === 'mnc' && mncPilih.keperluan_sijil.length > 0 && (
            <p className="mb-3 text-[12.5px] text-ink-2">Sijil wajib diisi awal daripada keperluan dalam profil {mncPilih.nama}. Ubah jika perlu.</p>
          )}
          <BorangTender mnc={mnc} mncPilih={mncPilih?.jenis === 'mnc' ? mncPilih : undefined} />
        </Kad></div>
      </div>
    </main>
  );
}
