import type { Metadata } from 'next';
import Link from 'next/link';
import { semakSijil, semuaMinat, semuaSijil, semuaTender, senaraiProfil, statusTender, tarikhBM, tenderBerkaitan, type Tender } from '@/lib/profil';
import { Kad, Kosong, LabelContoh, Pil, Sepanduk, butangBahaya, butangUtama } from '@/components/ProfilUI';
import { buangTenderContoh } from '../profil/tindakan';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Semua tender · Sistem Rantaian Bekalan JS-SEZ' };

export default async function SemuaTender() {
  const [tender, profil, sijil, minat] = await Promise.all([semuaTender(), senaraiProfil(), semuaSijil(), semuaMinat()]);
  const bilMinat = (id: number) => minat.filter((m) => m.tender_id === id).length;
  const pks = profil.filter((p) => p.jenis === 'pks');
  const bilCalon = (t: Tender) => pks.filter((p) => tenderBerkaitan(t, p.kategori) && semakSijil(t.sijil_wajib, sijil.filter((s) => s.profil_id === p.id)).lengkap).length;
  const dibuka = tender.filter((t) => statusTender(t).teks === 'Dibuka');
  const lain = tender.filter((t) => statusTender(t).teks !== 'Dibuka');
  const bilContoh = tender.filter((t) => t.contoh).length;

  const Baris = ({ t }: { t: Tender }) => {
    const st = statusTender(t);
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
              {bilCalon(t)} calon PKS <span className="font-normal text-ink-2">(kategori dan sijil wajib sepadan)</span> · {bilMinat(t.id)} minat
            </div>
          </div>
        </Link>
      </li>
    );
  };

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8">
      <Sepanduk
        label="Semua MNC · simulasi perolehan"
        tajuk="Tender semua MNC"
        sub="Gambaran keseluruhan tender yang dibuka oleh setiap MNC. Untuk membuka atau mengurus tender, masuk sebagai MNC berkenaan."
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
          <Link href="/padanan/mnc/" className={butangUtama}>Masuk sebagai MNC</Link>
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

      <div className="grid min-w-0 gap-5">
        <Kad tajuk={`Tender dibuka (${dibuka.length})`}>
          {dibuka.length ? <ul className="divide-y divide-line border-t border-line">{dibuka.map((t) => <Baris key={t.id} t={t} />)}</ul> : <Kosong>Belum ada tender dibuka.</Kosong>}
        </Kad>
        {lain.length > 0 && (
          <Kad tajuk={`Ditutup / tamat tempoh (${lain.length})`}>
            <ul className="divide-y divide-line border-t border-line">{lain.map((t) => <Baris key={t.id} t={t} />)}</ul>
          </Kad>
        )}
      </div>
    </main>
  );
}
