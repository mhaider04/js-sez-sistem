import type { Metadata } from 'next';
import Link from 'next/link';
import { semuaSijil, semuaTender, senaraiProfil, sijilAktif, statusTender, type Profil } from '@/lib/profil';
import { Kad, Kosong, Pil, butangKedua, butangUtama, kelasInput } from '@/components/ProfilUI';
import { daftarProfil } from './tindakan';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Profil syarikat · Sistem Rantaian Bekalan JS-SEZ' };

type Cari = { ralat?: string; cari?: string; jenis?: string };

export default async function SenaraiProfil({ searchParams }: { searchParams: Promise<Cari> }) {
  const { ralat, cari = '', jenis = '' } = await searchParams;
  const [profil, sijil, tender] = await Promise.all([senaraiProfil(), semuaSijil(), semuaTender()]);
  const kunci = cari.trim().toLowerCase();
  const tapis = (p: Profil) =>
    !kunci || [p.nama, p.sektor, p.negeri, p.lokasi, p.produk, ...p.kategori].some((v) => v?.toLowerCase().includes(kunci));
  const pks = profil.filter((p) => p.jenis === 'pks');
  const mnc = profil.filter((p) => p.jenis === 'mnc');
  const pksT = pks.filter(tapis);
  const mncT = mnc.filter(tapis);
  const bilSijil = (id: number) => sijil.filter((s) => s.profil_id === id && sijilAktif(s)).length;
  const bilTender = (id: number) => tender.filter((t) => t.profil_id === id && statusTender(t).teks === 'Dibuka').length;

  const Senarai = ({ data, j }: { data: Profil[]; j: 'pks' | 'mnc' }) =>
    data.length === 0 ? (
      <Kosong>{kunci ? 'Tiada padanan carian.' : `Belum ada profil ${j === 'pks' ? 'PKS' : 'MNC'}.`}</Kosong>
    ) : (
      <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto pr-1">
        {data.map((p) => (
          <li key={p.id}>
            <Link href={`/padanan/profil/${p.id}/`} className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition hover:bg-kabus">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[12px] font-bold text-white ${j === 'pks' ? 'bg-selat' : 'bg-navy'}`}>
                {p.nama.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-ink">{p.nama}</span>
                <span className="block truncate text-[12.5px] text-ink-2">
                  {[p.sektor, p.lokasi || p.negeri].filter(Boolean).join(' · ') || 'Profil belum dilengkapkan'}
                </span>
              </span>
              <span className="shrink-0">
                {j === 'pks' ? (
                  <Pil nada={bilSijil(p.id) ? 'ok' : 'biasa'}>{bilSijil(p.id)} sijil</Pil>
                ) : (
                  <Pil nada={bilTender(p.id) ? 'info' : 'biasa'}>{bilTender(p.id)} tender</Pil>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );

  const Daftar = ({ j }: { j: 'pks' | 'mnc' }) => (
    <form action={daftarProfil} className="flex min-w-0 flex-col gap-2 sm:flex-row">
      <input type="hidden" name="jenis" value={j} />
      <input name="nama" required maxLength={160} placeholder={j === 'pks' ? 'Nama PKS baharu' : 'Nama MNC baharu'} className={kelasInput} aria-label={j === 'pks' ? 'Nama PKS baharu' : 'Nama MNC baharu'} />
      <button className={`${butangUtama} shrink-0`}>Tambah {j === 'pks' ? 'PKS' : 'MNC'}</button>
    </form>
  );

  const tunjukPks = jenis !== 'mnc';
  const tunjukMnc = jenis !== 'pks';

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-line pb-5">
        <div className="min-w-0 max-w-3xl">
          <h1 className="text-[28px] leading-[1.1] text-navy sm:text-[34px]">Profil syarikat</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
            Profil awal dibina daripada data soal selidik platform padanan; setiap syarikat boleh mengemas kini profil sendiri.
            PKS menyenaraikan sijil yang dimiliki, MNC menyenaraikan keperluan pembekal.
          </p>
        </div>
        <dl className="flex gap-8">
          {[[pks.length, 'PKS'], [mnc.length, 'MNC']].map(([n, l]) => (
            <div key={l} className="flex flex-col-reverse">
              <dt className="mt-1 text-[13px] text-ink-2">profil {l}</dt>
              <dd className="font-display tnum text-[40px] leading-none font-bold text-navy">{n}</dd>
            </div>
          ))}
        </dl>
      </header>

      <form className="mb-5 flex flex-col gap-2 sm:flex-row" role="search">
        <input name="cari" defaultValue={cari} placeholder="Cari nama, sektor, lokasi, produk atau kategori" className={kelasInput} aria-label="Cari profil" />
        <select name="jenis" defaultValue={jenis} className={`${kelasInput} sm:w-48`} aria-label="Jenis syarikat">
          <option value="">PKS dan MNC</option>
          <option value="pks">PKS sahaja</option>
          <option value="mnc">MNC sahaja</option>
        </select>
        <button className={`${butangKedua} shrink-0 !py-2`}>Cari</button>
      </form>

      <div className={`grid gap-5 ${tunjukPks && tunjukMnc ? 'lg:grid-cols-2' : ''}`}>
        {tunjukPks && (
          <Kad tajuk={`PKS (${pksT.length}${kunci ? ` daripada ${pks.length}` : ''})`}>
            <Senarai data={pksT} j="pks" />
          </Kad>
        )}
        {tunjukMnc && (
          <Kad tajuk={`MNC (${mncT.length}${kunci ? ` daripada ${mnc.length}` : ''})`}>
            <Senarai data={mncT} j="mnc" />
          </Kad>
        )}
      </div>

      <div className="mt-5">
        <Kad tajuk="Pentadbir: tambah syarikat baharu" id="tambah">
          <p className="mb-3 text-[13px] text-ink-2">Untuk PKS atau MNC yang belum ada dalam senarai. Selepas ditambah, lengkapkan profilnya.</p>
          {ralat === 'nama' && <p role="alert" className="mb-3 text-[13px] text-[#a3352a]">Sila isi nama syarikat.</p>}
          <div className="grid gap-3 lg:grid-cols-2">
            <Daftar j="pks" />
            <Daftar j="mnc" />
          </div>
        </Kad>
      </div>
    </main>
  );
}
