import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Log masuk · Sistem Rantaian Bekalan JS-SEZ' };

const RALAT: Record<string, string> = {
  '1': 'Nama pengguna atau kata laluan tidak tepat. Sila cuba lagi.',
  '2': 'Akses belum dikonfigurasi pada pelayan. Hubungi pentadbir sistem.',
};

import { Ikon, cls } from '@/components/ui';

const MODUL = [
  { ikon: 'globe', tajuk: 'Dashboard Pemain Industri', teks: 'Peta 5,359 calon pembekal tempatan mengikut negeri, daerah Johor, zon JS-SEZ dan sektor, dengan direktori boleh tapis.' },
  { ikon: 'sasaran', tajuk: 'Padanan PKS–MNC', teks: 'Padanan pembekal tempatan dengan keperluan MNC berdasarkan kategori, pensijilan, lokasi dan kesediaan.' },
  { ikon: 'dokumen', tajuk: 'Keperluan MNC', teks: 'MNC menerbitkan keperluan perolehan; syarikat tempatan melihat keperluan yang sepadan dan menyatakan minat.' },
  { ikon: 'bangunan', tajuk: 'Profil syarikat', teks: 'Syarikat tempatan mengemas kini profil keupayaan, kategori bekalan dan pensijilan mereka.' },
];

export default async function Masuk({ searchParams }: { searchParams: Promise<{ ralat?: string }> }) {
  const { ralat } = await searchParams;
  return (
    <main className="latar-wira min-h-dvh text-white">
      <div className="mx-auto grid min-h-dvh max-w-6xl items-center gap-10 px-6 py-12 lg:grid-cols-[1.3fr_1fr]">
        <section>
          <div className="flex items-center gap-2">
            <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-[#3b8bff] to-[#0e9384] text-[14px] font-extrabold shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]">JS</span>
            <span className="text-[12px] font-bold tracking-[0.14em] text-[#8fc0ff] uppercase">Zon Ekonomi Khas Johor-Singapura</span>
          </div>
          <h1 className="mt-6 text-[36px] leading-[1.08] font-extrabold tracking-tight sm:text-[52px]">Sistem Rantaian Bekalan <span className="bg-gradient-to-r from-[#6fb1ff] to-[#4fd1c5] bg-clip-text text-transparent">JS-SEZ</span></h1>
          <p className="mt-4 max-w-xl text-[16.5px] leading-relaxed text-[#c9d6e8]">
            Pemetaan pemain industri tempatan dan padanan pembekal PKS dengan syarikat multinasional bagi rantaian bekalan JS-SEZ.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {MODUL.map((m) => (
              <div key={m.tajuk} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 backdrop-blur-sm">
                <div className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-lg bg-white/10 text-[#8fc0ff]"><Ikon n={m.ikon} saiz={16} /></span><span className="text-[15px] font-bold">{m.tajuk}</span></div>
                <p className="mt-2 text-[13px] leading-relaxed text-[#c9d6e8]">{m.teks}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-[12px] text-[#9fb0c4]">Universiti Teknologi Malaysia untuk BPEN Johor · Pentadbir platform padanan: BPENJ</p>
        </section>

        <section className="rounded-3xl bg-white p-8 text-ink shadow-[0_30px_80px_-20px_rgb(0_0_0/0.5)]">
          <h2 className="text-[22px] font-extrabold tracking-tight text-navy">Log masuk</h2>
          <p className="mt-1 text-[13px] text-ink-2">Akses terhad kepada BPENJ, pasukan projek, MNC dan syarikat yang didaftarkan oleh pentadbir.</p>
          <form method="post" action="/api/masuk/" className="mt-6 space-y-3">
            <label htmlFor="namaPengguna" className="block text-[13px] font-semibold">Nama pengguna</label>
            <input
              id="namaPengguna" name="namaPengguna" type="text" autoFocus autoComplete="username" autoCapitalize="none" spellCheck={false}
              placeholder="Kosongkan untuk pentadbir BPENJ"
              className={`${cls.input} !py-3 !text-[15px]`}
            />
            <label htmlFor="kataLaluan" className="block text-[13px] font-semibold">Kata laluan</label>
            <input
              id="kataLaluan" name="kataLaluan" type="password" required autoComplete="current-password"
              className={`${cls.input} !py-3 !text-[15px]`}
            />
            {ralat && RALAT[ralat] && <p role="alert" className="text-[13px] text-[#a33a2b]">{RALAT[ralat]}</p>}
            <button type="submit" className={`${cls.utama} !mt-5 w-full !py-3 !text-[15px]`}>
              Masuk
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
