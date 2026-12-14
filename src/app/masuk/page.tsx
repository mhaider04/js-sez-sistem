import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Log masuk · Sistem Rantaian Bekalan JS-SEZ' };

const RALAT: Record<string, string> = {
  '1': 'Kata laluan tidak tepat. Sila cuba lagi.',
  '2': 'Akses belum dikonfigurasi pada pelayan. Hubungi pentadbir sistem.',
};

const MODUL = [
  { tajuk: 'Dashboard Pemain Industri', teks: 'Peta 5,359 calon pembekal tempatan mengikut negeri, daerah Johor, zon JS-SEZ dan sektor, dengan direktori boleh tapis.' },
  { tajuk: 'Padanan PKS–MNC', teks: 'Prototaip Fasa 1: padanan pembekal tempatan dengan keperluan MNC berdasarkan kategori, pensijilan, lokasi dan kesediaan.' },
];

export default async function Masuk({ searchParams }: { searchParams: Promise<{ ralat?: string }> }) {
  const { ralat } = await searchParams;
  return (
    <main className="min-h-dvh bg-navy text-white">
      <div className="mx-auto grid min-h-dvh max-w-6xl items-center gap-10 px-6 py-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <section className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-kren text-[16px] font-black text-navy">JS</span>
            <span className="leading-none"><span className="block text-[16px] font-black uppercase">Rantaian Johor</span><span className="label-kecil mt-1 block !text-[10px] text-kren">Zon Ekonomi Khas Johor-Singapura</span></span>
          </div>
          <h1 className="mt-8 text-[40px] leading-[1.06] tracking-[-0.035em] sm:text-[60px]">Rantaian bekalan<br /><span className="serlah text-navy whitespace-nowrap">JS-SEZ</span></h1>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/75">
            Pemetaan pemain industri tempatan dan padanan pembekal PKS dengan syarikat multinasional bagi rantaian bekalan JS-SEZ.
          </p>
          <dl className="mt-9 grid gap-6 sm:grid-cols-2">
            {MODUL.map((m) => (
              <div key={m.tajuk} className="border-l-4 border-kren pl-4">
                <dt className="text-[17px] font-extrabold">{m.tajuk}</dt>
                <dd className="mt-1.5 text-[14px] leading-relaxed text-white/65">{m.teks}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 text-[12.5px] text-white/50">Dibangunkan oleh Universiti Teknologi Malaysia untuk BPEN Johor</p>
        </section>

        <section className="rounded-3xl bg-white p-7 text-ink shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)] sm:p-9">
          <h2 className="text-[26px] text-navy uppercase">Log masuk</h2>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">Akses terhad kepada pasukan projek dan pihak berkepentingan yang dibenarkan.</p>
          <form method="post" action="/api/masuk/" className="mt-6 space-y-3">
            <label htmlFor="kataLaluan" className="block text-[13.5px] font-bold">Kata laluan</label>
            <input
              id="kataLaluan" name="kataLaluan" type="password" required autoFocus autoComplete="current-password"
              className="w-full rounded-xl border border-line px-3.5 py-3 text-[15px] outline-none transition-colors focus:border-navy-2 focus:ring-3 focus:ring-navy-2/15"
            />
            {ralat && RALAT[ralat] && <p role="alert" className="text-[13px] text-[#a3352a]">{RALAT[ralat]}</p>}
            <button type="submit" className="!mt-5 w-full rounded-xl bg-kren py-3 text-[15px] font-extrabold text-navy transition-colors hover:bg-[#ffe34d]">
              Masuk
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
