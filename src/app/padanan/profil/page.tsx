import type { Metadata } from 'next';
import Link from 'next/link';
import { semuaSijil, semuaTender, senaraiProfil, sijilAktif, statusTender, type Profil } from '@/lib/profil';
import { Kad, Kosong, Pil, Sepanduk, butangKedua, butangUtama, kelasInput } from '@/components/ProfilUI';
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

  const Kartu = ({ p }: { p: Profil }) => {
    const j = p.jenis;
    const n = j === 'pks' ? bilSijil(p.id) : bilTender(p.id);
    return (
      <li className="flex min-w-0 flex-col rounded-md border border-line bg-white p-5 ">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-[16px] leading-snug font-semibold break-words">{p.nama}</h3>
            <p className="mt-0.5 text-[13.5px] text-ink-2">{j === 'pks' ? 'PKS' : 'MNC'}{p.sektor ? ` · ${p.sektor}` : ''}</p>
          </div>
        </div>
        {p.kategori.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {p.kategori.slice(0, 3).map((k) => <span key={k} className="rounded bg-kabus px-2 py-0.5 text-[12.5px] text-ink-2">{k}</span>)}
            {p.kategori.length > 3 && <span className="px-1 text-[12px] text-ink-2">+{p.kategori.length - 3}</span>}
          </div>
        )}
        <div className="flex-1" />
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-[12.5px]">
          <span className="min-w-0 truncate text-ink">
            {p.lokasi || p.negeri || 'Lokasi belum dinyatakan'}
          </span>
          <Pil nada={n ? (j === 'pks' ? 'ok' : 'info') : 'biasa'}>{n} {j === 'pks' ? 'sijil' : 'tender'}</Pil>
        </div>
        <Link href={`/padanan/profil/${p.id}/`} className={`${butangKedua} mt-3`}>Lihat profil</Link>
      </li>
    );
  };

  const Senarai = ({ data, j }: { data: Profil[]; j: 'pks' | 'mnc' }) =>
    data.length === 0 ? (
      <Kosong>{kunci ? 'Tiada padanan carian.' : `Belum ada profil ${j === 'pks' ? 'PKS' : 'MNC'}.`}</Kosong>
    ) : (
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((p) => <Kartu key={p.id} p={p} />)}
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
    <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8">
      <Sepanduk tajuk="Profil syarikat" label="Profil awal daripada data soal selidik"
        sub="Setiap syarikat boleh mengemas kini profil, sijil dan kategori bekalannya sendiri.">
        <dl className="flex gap-8">
          {[[pks.length, 'PKS'], [mnc.length, 'MNC']].map(([n, l]) => (
            <div key={l} className="flex flex-col-reverse">
              <dt className="label-kecil mt-1 text-ink-2">profil {l}</dt>
              <dd className="text-[28px] leading-none font-semibold">{n}</dd>
            </div>
          ))}
        </dl>
      </Sepanduk>
      <div className="mb-8 rounded-md border border-line bg-white p-4">
        <form className="flex gap-2" role="search">
          {jenis && <input type="hidden" name="jenis" value={jenis} />}
          <input name="cari" defaultValue={cari} placeholder="Cari nama, sektor, lokasi, produk atau kategori" className={kelasInput} aria-label="Cari profil" />
          <button className={`${butangUtama} shrink-0`}>Cari</button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Jenis syarikat">
          {[['', 'Semua'], ['pks', 'PKS sahaja'], ['mnc', 'MNC sahaja']].map(([v, l]) => {
            const q = new URLSearchParams({ ...(cari ? { cari } : {}), ...(v ? { jenis: v } : {}) }).toString();
            const on = jenis === v;
            return (
              <Link key={v} href={`/padanan/profil/${q ? `?${q}` : ''}`} aria-current={on ? 'true' : undefined}
                className={`rounded-md border px-3 py-1.5 text-[13.5px] font-medium transition-colors ${on ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink hover:border-navy hover:bg-biru-muda'}`}>
                {l}
              </Link>
            );
          })}
          <a href="#tambah" className="ml-auto py-1.5 text-[13.5px] font-semibold text-navy underline-offset-4 hover:underline">Tambah syarikat</a>
        </div>
      </div>

      <div className="grid gap-8">
        {tunjukPks && (
          <section>
            <h2 className="mb-3 flex items-baseline gap-3 text-[20px]">PKS <span className="label-kecil text-ink-2">{pksT.length}{kunci ? ` daripada ${pks.length}` : ''} profil</span></h2>
            <Senarai data={pksT} j="pks" />
          </section>
        )}
        {tunjukMnc && (
          <section>
            <h2 className="mb-3 flex items-baseline gap-3 text-[20px]">MNC <span className="label-kecil text-ink-2">{mncT.length}{kunci ? ` daripada ${mnc.length}` : ''} profil</span></h2>
            <Senarai data={mncT} j="mnc" />
          </section>
        )}
      </div>

      <div className="mt-8">
        <Kad tajuk="Pentadbir: tambah syarikat baharu" id="tambah">
          <p className="mb-3 text-[13px] text-ink-2">Untuk PKS atau MNC yang belum ada dalam senarai. Selepas ditambah, lengkapkan profilnya.</p>
          {ralat === 'nama' && <p role="alert" className="mb-3 text-[13px] text-[#a13325]">Sila isi nama syarikat.</p>}
          <div className="grid gap-3 lg:grid-cols-2">
            <Daftar j="pks" />
            <Daftar j="mnc" />
          </div>
        </Kad>
      </div>
    </main>
  );
}
