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

  const Kartu = ({ p }: { p: Profil }) => {
    const j = p.jenis;
    const n = j === 'pks' ? bilSijil(p.id) : bilTender(p.id);
    return (
      <li className="flex min-w-0 flex-col rounded-3xl border border-line bg-white p-5 shadow-[0_14px_34px_-28px_rgb(0_43_91/0.5)] transition-shadow hover:shadow-[0_18px_38px_-22px_rgb(0_43_91/0.45)]">
        <div className="flex items-start gap-3">
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[13px] font-black ${j === 'pks' ? 'bg-kren text-navy' : 'bg-navy text-kren'}`}>
            {p.nama.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] leading-snug font-extrabold break-words text-navy">{p.nama}</h3>
            <p className="label-kecil mt-1 !text-[10px] text-navy-2/80">{j === 'pks' ? 'PKS' : 'MNC'}{p.sektor ? ` · ${p.sektor}` : ''}</p>
          </div>
        </div>
        {p.kategori.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {p.kategori.slice(0, 3).map((k) => <span key={k} className="rounded-md bg-kabus px-2 py-0.5 text-[11.5px] font-semibold text-ink-2 ring-1 ring-line">{k}</span>)}
            {p.kategori.length > 3 && <span className="px-1 text-[11.5px] text-ink-2">+{p.kategori.length - 3}</span>}
          </div>
        )}
        <div className="flex-1" />
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-[12.5px]">
          <span className="min-w-0 truncate font-bold text-ink">
            <span aria-hidden className="mr-1 inline-block h-2 w-2 rounded-full bg-kren align-middle" />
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
      <section className="mb-6 grid gap-5 rounded-3xl bg-kren p-6 shadow-[0_20px_40px_-30px_rgb(140_110_0/0.9)] sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center">
        <div className="min-w-0">
          <h1 className="text-[30px] leading-[1.05] text-navy uppercase sm:text-[38px]">Profil syarikat</h1>
          <p className="label-kecil mt-2 max-w-md leading-relaxed text-navy/75">Profil awal daripada data soal selidik; setiap syarikat boleh mengemas kini profil sendiri</p>
          <dl className="mt-5 flex gap-8">
            {[[pks.length, 'PKS'], [mnc.length, 'MNC']].map(([n, l]) => (
              <div key={l} className="flex flex-col-reverse">
                <dt className="label-kecil mt-1 text-navy/70">profil {l}</dt>
                <dd className="tnum text-[38px] leading-none font-black text-navy">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="min-w-0">
          <form className="flex gap-2" role="search">
            {jenis && <input type="hidden" name="jenis" value={jenis} />}
            <input name="cari" defaultValue={cari} placeholder="Cari nama, sektor, lokasi, produk atau kategori" className={`${kelasInput} !border-transparent !py-3 shadow-[0_10px_24px_-16px_rgb(0_43_91/0.6)]`} aria-label="Cari profil" />
            <button className={`${butangUtama} shrink-0`}>Cari</button>
          </form>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Jenis syarikat">
            {[['', 'Semua'], ['pks', 'PKS sahaja'], ['mnc', 'MNC sahaja']].map(([v, l]) => {
              const q = new URLSearchParams({ ...(cari ? { cari } : {}), ...(v ? { jenis: v } : {}) }).toString();
              const on = jenis === v;
              return (
                <Link key={v} href={`/padanan/profil/${q ? `?${q}` : ''}`} aria-current={on ? 'true' : undefined}
                  className={`rounded-full px-4 py-2 text-[12px] font-extrabold tracking-[0.04em] uppercase transition-colors ${on ? 'bg-navy text-white' : 'bg-white text-navy hover:bg-white/70'}`}>
                  {l}
                </Link>
              );
            })}
            <a href="#tambah" className="ml-auto rounded-full px-3 py-2 text-[12px] font-extrabold text-navy underline-offset-4 hover:underline">+ Tambah syarikat</a>
          </div>
        </div>
      </section>

      <div className="grid gap-8">
        {tunjukPks && (
          <section>
            <h2 className="mb-3 flex items-baseline gap-3 text-[20px] text-navy uppercase">PKS <span className="label-kecil text-ink-2">{pksT.length}{kunci ? ` daripada ${pks.length}` : ''} profil</span></h2>
            <Senarai data={pksT} j="pks" />
          </section>
        )}
        {tunjukMnc && (
          <section>
            <h2 className="mb-3 flex items-baseline gap-3 text-[20px] text-navy uppercase">MNC <span className="label-kecil text-ink-2">{mncT.length}{kunci ? ` daripada ${mnc.length}` : ''} profil</span></h2>
            <Senarai data={mncT} j="mnc" />
          </section>
        )}
      </div>

      <div className="mt-8">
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
