import type { Metadata } from 'next';
import Link from 'next/link';
import { satuProfil, semakSijil, semuaSijil, semuaTender, senaraiProfil, statusTender, tarikhBM, type Tender } from '@/lib/profil';
import { Kad, Kosong, Pil, butangKedua, kelasInput } from '@/components/ProfilUI';
import BorangTender from '@/components/BorangTender';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Perolehan MNC · Sistem Rantaian Bekalan JS-SEZ' };

const RALAT: Record<string, string> = { mnc: 'Sila pilih MNC yang membuka tender.', tajuk: 'Sila isi produk atau barangan yang diperlukan.' };

export default async function Perolehan({ searchParams }: { searchParams: Promise<{ pks?: string; mnc?: string; ralat?: string }> }) {
  const sp = await searchParams;
  const [tender, profil, sijil] = await Promise.all([semuaTender(), senaraiProfil(), semuaSijil()]);
  const pks = profil.filter((p) => p.jenis === 'pks');
  const mnc = profil.filter((p) => p.jenis === 'mnc');
  const mncPilih = sp.mnc ? await satuProfil(Number(sp.mnc)) : undefined;
  const pksPilih = pks.find((p) => String(p.id) === sp.pks);
  const sijilPks = pksPilih ? sijil.filter((s) => s.profil_id === pksPilih.id) : [];
  const bilCalon = (wajib: string[]) => pks.filter((p) => semakSijil(wajib, sijil.filter((s) => s.profil_id === p.id)).lengkap).length;
  const dibuka = tender.filter((t) => statusTender(t).teks === 'Dibuka');
  const lain = tender.filter((t) => statusTender(t).teks !== 'Dibuka');

  const Baris = ({ t }: { t: Tender }) => {
    const st = statusTender(t);
    const s = pksPilih ? semakSijil(t.sijil_wajib, sijilPks) : null;
    return (
      <li>
        <Link href={`/padanan/tender/${t.id}/`} className="block rounded-lg border border-line bg-white px-4 py-3.5 transition hover:border-[#257de0]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="min-w-0 text-[15px] font-semibold break-words text-ink">{t.tajuk}</span>
            <Pil nada={st.nada}>{st.teks}</Pil>
            {s ? (
              <Pil nada={s.lengkap ? 'ok' : s.dipenuhi.length ? 'amaran' : 'bahaya'}>
                {s.lengkap ? 'Sijil wajib dipenuhi' : `Kurang: ${s.kurang.join(', ')}`}
              </Pil>
            ) : (
              <span className="text-[12.5px] text-ink-2 sm:ml-auto">{bilCalon(t.sijil_wajib)} calon PKS memenuhi sijil wajib</span>
            )}
          </div>
          <div className="mt-1 text-[12.5px] text-ink-2">
            {[t.mnc, t.kuantiti, t.lokasi, t.tarikh_tutup && `tutup ${tarikhBM(t.tarikh_tutup)}`].filter(Boolean).join(' · ')}
          </div>
          {t.sijil_wajib.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{t.sijil_wajib.map((x) => <Pil key={x} nada="info">{x}</Pil>)}</div>}
        </Link>
      </li>
    );
  };

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
      <header className="mb-5">
        <h1 className="text-[22px] font-bold text-navy">Perolehan MNC</h1>
        <p className="mt-1 max-w-3xl text-[14px] text-ink-2">
          Simulasi perolehan: MNC membuka tender bagi produk atau barangan yang diperlukan, dan PKS melihat tender yang dibuka serta sama ada sijil mereka memenuhi syarat.
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-5">
          <Kad tajuk={`Tender dibuka (${dibuka.length})`}>
            <form className="mb-4 flex flex-col gap-2 rounded-lg bg-[#f5f8fb] p-3 sm:flex-row sm:items-center">
              <label htmlFor="pks" className="shrink-0 text-[13px] font-medium">Lihat sebagai PKS</label>
              <select id="pks" name="pks" defaultValue={pksPilih?.id ?? ''} className={kelasInput}>
                <option value="">Semua (paparan umum)</option>
                {pks.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
              </select>
              <button className={`${butangKedua} shrink-0 !py-2`}>Papar</button>
            </form>
            {pksPilih && (
              <p className="mb-3 text-[12.5px] text-ink-2">
                Paparan untuk <Link href={`/padanan/profil/${pksPilih.id}/`} className="font-medium text-[#257de0] hover:underline">{pksPilih.nama}</Link>: semakan sijil sahaja (padanan potensi).
              </p>
            )}
            {dibuka.length ? <ul className="grid gap-3">{dibuka.map((t) => <Baris key={t.id} t={t} />)}</ul> : <Kosong>Belum ada tender dibuka. Buka tender pertama melalui borang di sebelah.</Kosong>}
          </Kad>
          {lain.length > 0 && (
            <Kad tajuk={`Ditutup / tamat tempoh (${lain.length})`}>
              <ul className="grid gap-3">{lain.map((t) => <Baris key={t.id} t={t} />)}</ul>
            </Kad>
          )}
        </div>

        <Kad tajuk="MNC: buka tender baharu" id="buka">
          {sp.ralat && RALAT[sp.ralat] && <p role="alert" className="mb-3 text-[13px] text-[#a33a2b]">{RALAT[sp.ralat]}</p>}
          {mncPilih?.jenis === 'mnc' && mncPilih.keperluan_sijil.length > 0 && (
            <p className="mb-3 text-[12.5px] text-ink-2">Sijil wajib diisi awal daripada keperluan dalam profil {mncPilih.nama}. Ubah jika perlu.</p>
          )}
          <BorangTender mnc={mnc} mncPilih={mncPilih?.jenis === 'mnc' ? mncPilih : undefined} />
        </Kad>
      </div>
    </main>
  );
}
