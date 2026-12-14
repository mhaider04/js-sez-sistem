import type { Metadata } from 'next';
import Link from 'next/link';
import { semuaSijil, semuaTender, senaraiProfil, semakSijil, statusTender, tarikhBM } from '@/lib/profil';
import { Kad, Kosong, Pil } from '@/components/ProfilUI';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Tender MNC · Sistem Rantaian Bekalan JS-SEZ' };

export default async function SenaraiTender() {
  const [tender, profil, sijil] = await Promise.all([semuaTender(), senaraiProfil(), semuaSijil()]);
  const pks = profil.filter((p) => p.jenis === 'pks');
  const bilCalon = (wajib: string[]) => pks.filter((p) => semakSijil(wajib, sijil.filter((s) => s.profil_id === p.id)).lengkap).length;
  const dibuka = tender.filter((t) => statusTender(t).teks === 'Dibuka');
  const lain = tender.filter((t) => statusTender(t).teks !== 'Dibuka');

  const Senarai = ({ data }: { data: typeof tender }) => (
    <ul className="grid gap-3">
      {data.map((t) => {
        const st = statusTender(t);
        const n = bilCalon(t.sijil_wajib);
        return (
          <li key={t.id}>
            <Link href={`/tender/${t.id}/`} className="block rounded-lg border border-line bg-white px-4 py-3.5 transition hover:border-[#257de0]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-semibold text-ink">{t.tajuk}</span>
                <Pil nada={st.nada}>{st.teks}</Pil>
                <span className="ml-auto text-[12.5px] text-ink-2">{n} calon PKS memenuhi sijil wajib</span>
              </div>
              <div className="mt-1 text-[12.5px] text-ink-2">
                {[t.mnc, t.kuantiti, t.lokasi, t.tarikh_tutup && `tutup ${tarikhBM(t.tarikh_tutup)}`].filter(Boolean).join(' · ')}
              </div>
              {t.sijil_wajib.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{t.sijil_wajib.map((s) => <Pil key={s} nada="info">{s}</Pil>)}</div>}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <header className="mb-5">
        <h1 className="text-[22px] font-bold text-navy">Tender MNC</h1>
        <p className="mt-1 max-w-3xl text-[14px] text-ink-2">
          Produk dan barangan yang MNC mahu dibekalkan oleh PKS. Tender dibuka dan diurus daripada profil MNC.
        </p>
      </header>
      <div className="grid gap-5">
        <Kad tajuk={`Dibuka (${dibuka.length})`}>
          {dibuka.length ? <Senarai data={dibuka} /> : <Kosong>Belum ada tender dibuka. MNC boleh membuka tender daripada <Link href="/profil/" className="text-[#257de0] hover:underline">profil</Link> masing-masing.</Kosong>}
        </Kad>
        {lain.length > 0 && (
          <Kad tajuk={`Ditutup / tamat tempoh (${lain.length})`}>
            <Senarai data={lain} />
          </Kad>
        )}
      </div>
    </main>
  );
}
