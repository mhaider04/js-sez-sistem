import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Log masuk · Sistem Rantaian Bekalan JS-SEZ' };

const RALAT: Record<string, string> = {
  '1': 'Nama pengguna atau kata laluan tidak tepat. Sila cuba lagi.',
  '2': 'Akses belum dikonfigurasi pada pelayan. Hubungi pentadbir sistem.',
};

const MODUL = [
  { tajuk: 'Dashboard Pemain Industri', teks: 'Peta 5,359 calon pembekal tempatan mengikut negeri, daerah Johor, zon JS-SEZ dan sektor, dengan direktori boleh tapis.' },
  { tajuk: 'Padanan PKS–MNC', teks: 'Padanan pembekal tempatan dengan keperluan MNC berdasarkan kategori, pensijilan, lokasi dan kesediaan.' },
  { tajuk: 'Keperluan MNC', teks: 'MNC menerbitkan keperluan perolehan; syarikat tempatan melihat keperluan yang sepadan dan menyatakan minat.' },
  { tajuk: 'Profil syarikat', teks: 'Syarikat tempatan mengemas kini profil keupayaan, kategori bekalan dan pensijilan mereka.' },
];

export default async function Masuk({ searchParams }: { searchParams: Promise<{ ralat?: string }> }) {
  const { ralat } = await searchParams;
  return (
    <main className="min-h-dvh bg-navy text-white">
      <div className="mx-auto grid min-h-dvh max-w-6xl items-center gap-10 px-6 py-12 lg:grid-cols-[1.3fr_1fr]">
        <section>
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#257de0] text-[13px] font-bold">JS</span>
            <span className="text-[13px] font-semibold tracking-[0.12em] text-[#9dc8f7] uppercase">Zon Ekonomi Khas Johor-Singapura</span>
          </div>
          <h1 className="mt-5 text-[34px] leading-tight font-bold sm:text-[44px]">Sistem Rantaian Bekalan JS-SEZ</h1>
          <p className="mt-3 max-w-xl text-[16px] text-[#cfd9e6]">
            Pemetaan pemain industri tempatan dan padanan pembekal PKS dengan syarikat multinasional bagi rantaian bekalan JS-SEZ.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {MODUL.map((m) => (
              <div key={m.tajuk} className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                <div className="text-[15px] font-semibold">{m.tajuk}</div>
                <p className="mt-1 text-[13px] leading-relaxed text-[#cfd9e6]">{m.teks}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-[12px] text-[#9fb0c4]">Universiti Teknologi Malaysia untuk BPEN Johor · Pentadbir platform padanan: BPENJ</p>
        </section>

        <section className="rounded-2xl bg-white p-7 text-ink shadow-xl">
          <h2 className="text-[20px] font-semibold text-navy">Log masuk</h2>
          <p className="mt-1 text-[13px] text-ink-2">Akses terhad kepada BPENJ, pasukan projek, MNC dan syarikat yang didaftarkan oleh pentadbir.</p>
          <form method="post" action="/api/masuk/" className="mt-5 space-y-3">
            <label htmlFor="namaPengguna" className="block text-[13px] font-medium">Nama pengguna</label>
            <input
              id="namaPengguna" name="namaPengguna" type="text" autoFocus autoComplete="username" autoCapitalize="none" spellCheck={false}
              placeholder="Kosongkan untuk pentadbir BPENJ"
              className="w-full rounded-lg border border-line px-3 py-2.5 text-[15px] outline-none focus:border-[#257de0] focus:ring-2 focus:ring-[#257de0]/25"
            />
            <label htmlFor="kataLaluan" className="block text-[13px] font-medium">Kata laluan</label>
            <input
              id="kataLaluan" name="kataLaluan" type="password" required autoComplete="current-password"
              className="w-full rounded-lg border border-line px-3 py-2.5 text-[15px] outline-none focus:border-[#257de0] focus:ring-2 focus:ring-[#257de0]/25"
            />
            {ralat && RALAT[ralat] && <p role="alert" className="text-[13px] text-[#a33a2b]">{RALAT[ralat]}</p>}
            <button type="submit" className="w-full rounded-lg bg-navy py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#16395f]">
              Masuk
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
