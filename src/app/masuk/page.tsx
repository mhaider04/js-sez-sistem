import type { Metadata } from 'next';
import GarisJohor from '@/components/GarisJohor';
import LogoJohor from '@/components/LogoJohor';
import { kelasInput } from '@/lib/gaya';

export const metadata: Metadata = { title: 'Log masuk · Sistem Rantaian Bekalan JS-SEZ' };

const RALAT: Record<string, string> = {
  '1': 'Kata laluan tidak tepat. Sila cuba lagi.',
  '2': 'Akses belum dikonfigurasi pada pelayan. Hubungi pentadbir sistem.',
};

const MODUL = [
  { tajuk: 'Dashboard Pemain Industri', teks: 'Peta 5,302 calon pembekal tempatan mengikut negeri, daerah Johor, zon JS-SEZ dan sektor, dengan direktori boleh tapis.' },
  { tajuk: 'Padanan PKS–MNC', teks: 'Prototaip Fasa 1: padanan pembekal tempatan dengan keperluan MNC berdasarkan kategori, pensijilan, lokasi dan kesediaan.' },
];

export default async function Masuk({ searchParams }: { searchParams: Promise<{ ralat?: string }> }) {
  const { ralat } = await searchParams;
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.25fr_1fr]">
      <section className="relative flex min-w-0 flex-col overflow-hidden bg-navy px-6 py-8 text-white sm:px-12 lg:py-12 xl:px-20">
        <GarisJohor className="pointer-events-none absolute top-[66%] -right-16 hidden w-[80%] text-white/20 lg:block" />
        <div className="relative flex items-center gap-3">
          <LogoJohor className="h-10 w-10 shrink-0 rounded-md ring-1 ring-white/40" />
          <span className="leading-tight"><span className="block text-[17px] font-semibold">Rantaian Johor</span><span className="block text-[13px] text-white/75">Zon Ekonomi Khas Johor-Singapura</span></span>
        </div>
        <div className="relative mt-10 lg:mt-[12vh]">
          <h1 className="max-w-lg text-[32px] leading-[1.15] sm:text-[44px]">Rantaian bekalan JS&#8209;SEZ</h1>
          <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/85">
            Pemetaan pemain industri tempatan dan padanan pembekal PKS dengan syarikat multinasional bagi rantaian bekalan JS-SEZ.
          </p>
          <dl className="mt-8 hidden max-w-xl gap-5 sm:grid">
            {MODUL.map((m) => (
              <div key={m.tajuk} className="border-t border-white/25 pt-4">
                <dt className="text-[16px] font-semibold">{m.tajuk}</dt>
                <dd className="mt-1 text-[14px] leading-relaxed text-white/80">{m.teks}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="relative mt-10 text-[13px] text-white/75 lg:mt-auto lg:pt-10">Dibangunkan oleh Universiti Teknologi Malaysia untuk BPEN Johor</p>
      </section>

      <section className="flex items-start justify-center bg-white px-6 py-10 sm:px-12 lg:items-center">
        <div className="w-full max-w-sm">
          <h2 className="text-[26px]">Log masuk</h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">Akses terhad kepada pasukan projek dan pihak berkepentingan yang dibenarkan.</p>
          <form method="post" action="/api/masuk/" className="mt-6">
            <label htmlFor="kataLaluan" className="mb-1.5 block text-[14px] font-medium">Kata laluan</label>
            <input
              id="kataLaluan" name="kataLaluan" type="password" required autoFocus autoComplete="current-password"
              className={`${kelasInput} !py-3 !text-[16px]`}
            />
            {ralat && RALAT[ralat] && <p role="alert" className="mt-2 text-[13.5px] text-[#a13325]">{RALAT[ralat]}</p>}
            <button type="submit" className="mt-5 w-full rounded-md bg-navy py-3 text-[15px] font-semibold text-white transition-colors hover:bg-navy-2">
              Masuk
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
