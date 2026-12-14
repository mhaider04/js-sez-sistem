import type { Metadata } from 'next';
import Link from 'next/link';
import { satuProfil, semakSijil, semuaMinat, semuaSijil, semuaTender, senaraiProfil, statusTender, tarikhBM, tenderBerkaitan, type Tender } from '@/lib/profil';
import { Kad, Kosong, LabelContoh, Pil, butangBahaya, butangKedua, kelasInput } from '@/components/ProfilUI';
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
        <Link href={`/padanan/tender/${t.id}/`} className="block rounded-lg border border-line bg-white px-4 py-3.5 transition-colors hover:border-selat hover:bg-kabus/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="min-w-0 text-[15px] font-semibold break-words text-ink">{t.tajuk}</span>
            {t.contoh && <LabelContoh />}
            <Pil nada={st.nada}>{st.teks}</Pil>
            {s ? (
              <Pil nada={s.lengkap ? 'ok' : s.dipenuhi.length ? 'amaran' : 'bahaya'}>
                {s.lengkap ? 'Sijil wajib dipenuhi' : `Kurang: ${s.kurang.join(', ')}`}
              </Pil>
            ) : (
              <span className="text-[12.5px] text-ink-2 sm:ml-auto">{bilCalon(t)} calon PKS (kategori dan sijil wajib sepadan) · {bilMinat(t.id)} minat</span>
            )}
          </div>
          <div className="mt-1 text-[12.5px] text-ink-2">
            {[t.mnc, t.kuantiti, t.lokasi, t.tarikh_tutup && `tutup ${tarikhBM(t.tarikh_tutup)}`].filter(Boolean).join(' · ')}
          </div>
          {(t.kategori.length > 0 || t.sijil_wajib.length > 0) && (
            <div className="mt-2 flex flex-wrap gap-1">
              {t.kategori.map((x) => <Pil key={x} nada="biasa">{x}</Pil>)}
              {t.sijil_wajib.map((x) => <Pil key={x} nada="info">{x}</Pil>)}
            </div>
          )}
        </Link>
      </li>
    );
  };

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
      <header className="mb-6 border-b border-line pb-5">
        <h1 className="text-[28px] leading-[1.1] text-navy sm:text-[34px]">Paparan MNC: perolehan</h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-2">
          Simulasi perolehan: MNC membuka tender bagi produk atau barangan yang diperlukan, dan melihat calon PKS serta PKS yang menyatakan minat. PKS melihat tender ini di tab Paparan PKS.
        </p>
        {bilContoh > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-dashed border-kren bg-kren-muda/50 px-4 py-3 text-[13.5px]">
            <LabelContoh />
            <span className="min-w-0 flex-1 text-ink">
              {bilContoh} tender bertanda ini ialah contoh untuk demo, dibina daripada kategori perolehan, sijil dan zon MNC dalam soal selidik. Ia bukan tender sebenar.
            </span>
            <details className="shrink-0">
              <summary className="cursor-pointer text-[13px] font-medium text-[#a3352a]">Pentadbir: buang semua contoh</summary>
              <form action={buangTenderContoh} className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-[12.5px] text-ink-2">Minat PKS pada tender contoh turut dipadam.</span>
                <button className={butangBahaya}>Ya, buang {bilContoh} tender contoh</button>
              </form>
            </details>
          </div>
        )}
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-5">
          <Kad tajuk={`Tender dibuka (${dibuka.length})`}>
            {dibuka.length ? <ul className="grid gap-3">{dibuka.map((t) => <Baris key={t.id} t={t} />)}</ul> : <Kosong>Belum ada tender dibuka. Buka tender pertama melalui borang di sebelah.</Kosong>}
          </Kad>
          {lain.length > 0 && (
            <Kad tajuk={`Ditutup / tamat tempoh (${lain.length})`}>
              <ul className="grid gap-3">{lain.map((t) => <Baris key={t.id} t={t} />)}</ul>
            </Kad>
          )}
        </div>

        <Kad tajuk="MNC: buka tender baharu" id="buka">
          {sp.ralat && RALAT[sp.ralat] && <p role="alert" className="mb-3 text-[13px] text-[#a3352a]">{RALAT[sp.ralat]}</p>}
          {mncPilih?.jenis === 'mnc' && mncPilih.keperluan_sijil.length > 0 && (
            <p className="mb-3 text-[12.5px] text-ink-2">Sijil wajib diisi awal daripada keperluan dalam profil {mncPilih.nama}. Ubah jika perlu.</p>
          )}
          <BorangTender mnc={mnc} mncPilih={mncPilih?.jenis === 'mnc' ? mncPilih : undefined} />
        </Kad>
      </div>
    </main>
  );
}
