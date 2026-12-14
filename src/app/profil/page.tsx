import type { Metadata } from 'next';
import Link from 'next/link';
import { semuaSijil, semuaTender, senaraiProfil, sijilAktif, type Profil } from '@/lib/profil';
import { Kad, Kosong, Pil, butangUtama, kelasInput } from '@/components/ProfilUI';
import { daftarProfil } from './tindakan';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Profil PKS & MNC · Sistem Rantaian Bekalan JS-SEZ' };

export default async function SenaraiProfil({ searchParams }: { searchParams: Promise<{ ralat?: string }> }) {
  const { ralat } = await searchParams;
  const [profil, sijil, tender] = await Promise.all([senaraiProfil(), semuaSijil(), semuaTender()]);
  const pks = profil.filter((p) => p.jenis === 'pks');
  const mnc = profil.filter((p) => p.jenis === 'mnc');
  const bilSijil = (id: number) => sijil.filter((s) => s.profil_id === id && sijilAktif(s)).length;
  const bilTender = (id: number) => tender.filter((t) => t.profil_id === id && t.status === 'Dibuka').length;

  const Senarai = ({ data, jenis }: { data: Profil[]; jenis: 'pks' | 'mnc' }) =>
    data.length === 0 ? (
      <Kosong>Belum ada profil {jenis === 'pks' ? 'PKS' : 'MNC'}. Daftar yang pertama di atas.</Kosong>
    ) : (
      <ul className="divide-y divide-line">
        {data.map((p) => (
          <li key={p.id}>
            <Link href={`/profil/${p.id}/`} className="flex items-center gap-3 rounded-lg px-2 py-3 transition hover:bg-[#f5f8fb]">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[13px] font-bold text-white ${jenis === 'pks' ? 'bg-[#0b5d6b]' : 'bg-[#257de0]'}`}>
                {p.nama.slice(0, 2).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-ink">{p.nama}</span>
                <span className="block truncate text-[12.5px] text-ink-2">
                  {[p.sektor, p.lokasi || p.negeri].filter(Boolean).join(' · ') || 'Profil belum dilengkapkan'}
                </span>
              </span>
              {jenis === 'pks' ? (
                <Pil nada={bilSijil(p.id) ? 'ok' : 'biasa'}>{bilSijil(p.id)} sijil</Pil>
              ) : (
                <Pil nada={bilTender(p.id) ? 'info' : 'biasa'}>{bilTender(p.id)} tender dibuka</Pil>
              )}
            </Link>
          </li>
        ))}
      </ul>
    );

  const Daftar = ({ jenis }: { jenis: 'pks' | 'mnc' }) => (
    <form action={daftarProfil} className="flex flex-col gap-2 sm:flex-row">
      <input type="hidden" name="jenis" value={jenis} />
      <input name="nama" required maxLength={160} placeholder={jenis === 'pks' ? 'Nama syarikat PKS' : 'Nama syarikat MNC'} className={kelasInput} aria-label="Nama syarikat" />
      <button className={`${butangUtama} shrink-0`}>Daftar profil</button>
    </form>
  );

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
      <header className="mb-5">
        <h1 className="text-[22px] font-bold text-navy">Profil PKS & MNC</h1>
        <p className="mt-1 max-w-3xl text-[14px] text-ink-2">
          Setiap syarikat ada profil sendiri yang boleh dikemas kini. PKS menyenaraikan sijil yang dimiliki; MNC menyenaraikan keperluan dan membuka tender
          bagi produk atau barangan yang mahu dibekalkan oleh PKS.
        </p>
        {ralat === 'nama' && <p role="alert" className="mt-2 text-[13px] text-[#a33a2b]">Sila isi nama syarikat.</p>}
      </header>
      <div className="grid gap-5 lg:grid-cols-2">
        <Kad tajuk={`PKS (${pks.length})`}>
          <div className="mb-4"><Daftar jenis="pks" /></div>
          <Senarai data={pks} jenis="pks" />
        </Kad>
        <Kad tajuk={`MNC (${mnc.length})`}>
          <div className="mb-4"><Daftar jenis="mnc" /></div>
          <Senarai data={mnc} jenis="mnc" />
        </Kad>
      </div>
      <p className="mt-5 text-[12px] text-ink-2">Versi demonstrasi: semua pengguna yang melepasi kata laluan sistem boleh mengemas kini profil.</p>
    </main>
  );
}
