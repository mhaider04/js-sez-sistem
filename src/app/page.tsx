import type { Metadata } from 'next';
import Link from 'next/link';
import { q } from '@/lib/db';
import { sesiSemasa } from '@/lib/akses';
import { pastikanBenih } from '@/lib/benih';
import { SELECT_KEPERLUAN, pksBolehPadan, senaraiPadanan, type BarisKeperluan } from '@/lib/keperluan';
import { IKUT_SEKTOR, JOHOR, JUMLAH, META, SEKTOR_JSSEZ, kumpulanIkutSektor } from '@/lib/master';
import { SIJIL, label } from '@/lib/rujukan';
import { Ikon, Kpi, Pil, cls } from '@/components/ui';

export const metadata: Metadata = { title: 'Portal Rantaian Johor · JS-SEZ' };
export const dynamic = 'force-dynamic';

const nf = (n: number) => n.toLocaleString('ms-MY');
function Tag({ jenis }: { jenis: 'FAKTA' | 'INFERENS' }) {
  return <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider ${jenis === 'FAKTA' ? 'bg-[#e6f0fc] text-[#1757ac]' : 'bg-[#fdf0e6] text-[#a4471a]'}`}>{jenis}</span>;
}

export default async function Utama() {
  const sesi = await sesiSemasa();
  await pastikanBenih();
  const [[kira], posting, pks] = await Promise.all([
    q<{ mnc: number; pks: number; posting: number }>(`SELECT count(*) FILTER (WHERE jenis = 'mnc' AND status = 'aktif')::int AS mnc,
      count(*) FILTER (WHERE jenis = 'pembekal' AND sumber <> 'Master List' AND status = 'aktif')::int AS pks,
      (SELECT count(*)::int FROM keperluan WHERE status = 'Dibuka') AS posting FROM syarikat`),
    q<BarisKeperluan>(`${SELECT_KEPERLUAN} WHERE k.status = 'Dibuka' ORDER BY k.dicipta DESC`),
    pksBolehPadan(false),
  ]);

  // Jurang ekosistem: daripada posting MNC sebenar yang masih dibuka (INFERENS).
  const jurang = posting.map((k) => {
    const p = senaraiPadanan(k, pks);
    const kurang = new Map<string, number>();
    for (const x of p) if (x.r.kelas === 'hampir') for (const c of x.r.kurang) kurang.set(c, (kurang.get(c) ?? 0) + 1);
    const utama = [...kurang.entries()].sort((a, b) => b[1] - a[1])[0];
    return { k, calon: p.filter((x) => x.r.kelas === 'calon').length, hampir: p.filter((x) => x.r.kelas === 'hampir').length, utama };
  }).sort((a, b) => a.calon - b.calon || b.hampir - a.hampir).slice(0, 6);

  const ikutSektor = kumpulanIkutSektor();
  return (
    <>
      <header className="latar-wira text-white">
        <div className="mx-auto max-w-[1280px] px-4 pt-10 pb-24 sm:px-6 sm:pt-14">
          <div className="text-[12px] font-bold tracking-[0.14em] text-[#8fc0ff] uppercase">Zon Ekonomi Khas Johor-Singapura</div>
          <h1 className="mt-2 max-w-3xl text-[34px] leading-[1.1] font-extrabold tracking-tight sm:text-[46px]">Portal Rantaian Johor</h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#c9d6e8]">Pemetaan pemain industri tempatan dan padanan potensi antara MNC dan PKS bagi rantaian bekalan JS-SEZ. Portal ini memberi maklumat untuk semakan manusia; keputusan memilih pembekal kekal pada MNC.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/peta/" className={cls.terang}><Ikon n="globe" saiz={16} />Buka Paparan BPENJ</Link>
            <Link href="/pilih/" className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-[13.5px] font-semibold text-white ring-1 ring-white/20 hover:bg-white/15">
              {sesi && sesi.p !== 'pelawat' ? 'Tukar peranan' : 'Masuk sebagai MNC / PKS / pentadbir'}
            </Link>
          </div>
        </div>
      </header>

      <main className={cls.halaman}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          <Kpi nilai={nf(JUMLAH)} label={`syarikat dikenal pasti dalam Master List (${(100 * JOHOR / JUMLAH).toFixed(1)}% di Johor)`} ikon={<Ikon n="bangunan" />} nada="navy" />
          <Kpi nilai={SEKTOR_JSSEZ.length} label="sektor JS-SEZ" ikon={<Ikon n="kotak" />} nada="teal" />
          <Kpi nilai={nf(kira.mnc)} label="MNC dalam platform padanan" ikon={<Ikon n="globe" />} nada="biru" />
          <Kpi nilai={nf(kira.pks)} label="PKS dalam platform padanan" ikon={<Ikon n="kilang" />} nada="amber" />
          <Kpi nilai={nf(kira.posting)} label="posting MNC dibuka" ikon={<Ikon n="dokumen" />} nada="hijau" />
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-ink-2"><Tag jenis="FAKTA" />Kiraan Master List: {META.failSumber} (dijana {META.dijana}). Kiraan platform dibaca terus daripada pangkalan data.</p>

        {jurang.length > 0 && (
          <section className="mt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[20px] font-bold tracking-tight text-navy">Jurang ekosistem</h2>
              <span className="flex items-center gap-2 text-[12.5px] text-ink-2"><Tag jenis="INFERENS" />Dikira daripada posting MNC yang masih dibuka dan profil PKS dalam platform.</span>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {jurang.map(({ k, calon, hampir, utama }) => (
                <div key={k.id} className={`${cls.kad} !p-5`}>
                  <div className="text-[12px] font-semibold text-ink-2">{k.mnc}</div>
                  <div className="mt-0.5 line-clamp-2 text-[15px] font-bold text-navy">{k.tajuk}</div>
                  <div className="mt-3 flex gap-4">
                    <div><div className={`tnum text-[24px] font-extrabold ${calon ? 'text-[#157347]' : 'text-[#b2382a]'}`}>{calon}</div><div className="text-[11.5px] text-ink-2">calon pembekal</div></div>
                    <div><div className="tnum text-[24px] font-extrabold text-[#b7791f]">{hampir}</div><div className="text-[11.5px] text-ink-2">hampir sepadan</div></div>
                  </div>
                  {utama && <p className="mt-2 text-[12.5px] text-ink-2">Jurang paling kerap: <Pil nada="amaran">{label(SIJIL, utama[0])}</Pil> belum disahkan bagi {utama[1]} PKS.</p>}
                  {!calon && !hampir && <p className="mt-2 text-[12.5px] text-ink-2">Tiada PKS dalam platform dengan kategori bekalan yang sepadan.</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[20px] font-bold tracking-tight text-navy">Direktori ikut sektor dan kumpulan industri</h2>
            <Link href="/peta/" className={`${cls.pautan} text-[13px]`}>Cari syarikat dalam Paparan BPENJ ›</Link>
          </div>
          <p className="mt-1 flex items-center gap-2 text-[12.5px] text-ink-2"><Tag jenis="FAKTA" />Bilangan syarikat dalam Master List (direktori awam, bukan senarai pembekal MNC yang disahkan).</p>
          <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {[...IKUT_SEKTOR].sort((a, b) => Number(a[0] === 'Belum dipetakan') - Number(b[0] === 'Belum dipetakan')).map(([sektor, n]) => (
              <div key={sektor} className={`${cls.kad} !p-5`}>
                <div className="flex items-baseline justify-between gap-2"><h3 className="text-[15px] font-bold text-navy">{sektor === 'Belum dipetakan' ? 'Sektor belum dipetakan' : sektor}</h3><span className="tnum text-[15px] font-extrabold text-biru">{nf(n)}</span></div>
                <ul className="mt-2 space-y-1 text-[13px]">
                  {[...(ikutSektor.get(sektor) ?? new Map()).entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, m]) => (
                    <li key={k} className="flex justify-between gap-3"><span className="truncate text-ink-2">{k}</span><span className="tnum shrink-0 font-semibold">{nf(m)}</span></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <footer className="mt-10 border-t border-line pt-4 text-[12px] text-ink-2">Dibangunkan oleh UTM untuk kajian model penyertaan pemain industri tempatan dalam rantaian bekalan JS-SEZ. Versi demonstrasi.</footer>
      </main>
    </>
  );
}
