import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Masuk · Portal Rantaian Johor' };

const RALAT: Record<string, string> = {
  '1': 'Kata laluan tidak tepat. Sila cuba lagi.',
  '2': 'Akses belum dikonfigurasi pada pelayan. Hubungi pentadbir sistem.',
};

import { Ikon, cls } from '@/components/ui';

const MODUL = [
  { ikon: 'globe', tajuk: 'Paparan BPENJ', teks: 'Peta calon pembekal tempatan mengikut negeri, daerah Johor, zon JS-SEZ dan sektor, dengan direktori boleh tapis.' },
  { ikon: 'dokumen', tajuk: 'Posting keperluan MNC', teks: 'MNC menerbitkan keperluan dan melihat senarai calon PKS beserta sebab padanan.' },
  { ikon: 'bangunan', tajuk: 'Profil PKS', teks: 'PKS mengisi keupayaan dan memuat naik sijil; pentadbir mengesahkan sijil sebelum dikira.' },
  { ikon: 'sasaran', tajuk: 'Padanan potensi', teks: 'Enjin berasaskan peraturan yang telus. Keputusan memilih pembekal kekal pada MNC.' },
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
          <h1 className="mt-6 text-[36px] leading-[1.08] font-extrabold tracking-tight sm:text-[52px]">Portal Rantaian <span className="bg-gradient-to-r from-[#6fb1ff] to-[#4fd1c5] bg-clip-text text-transparent">Johor</span></h1>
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
          <p className="mt-8 text-[12px] text-[#9fb0c4]">Dibangunkan oleh UTM untuk kajian JS-SEZ · Versi demonstrasi</p>
        </section>

        <section className="rounded-3xl bg-white p-8 text-ink shadow-[0_30px_80px_-20px_rgb(0_0_0/0.5)]">
          <h2 className="text-[22px] font-extrabold tracking-tight text-navy">Masuk</h2>
          <p className="mt-1 text-[13px] text-ink-2">Versi demonstrasi untuk pasukan kajian. Masukkan kata laluan sistem; anda boleh memilih paparan MNC, PKS atau pentadbir selepas itu.</p>
          <form method="post" action="/api/masuk/" className="mt-6 space-y-3">
            <label htmlFor="kataLaluan" className="block text-[13px] font-semibold">Kata laluan</label>
            <input
              id="kataLaluan" name="kataLaluan" type="password" required autoFocus autoComplete="current-password"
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
