import { JENIS_SIJIL } from '@/lib/profil';

export const kelasInput =
  'w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[14px] outline-none transition-colors placeholder:text-ink-2/60 hover:border-[#c4cfdb] focus:border-navy-2 focus:ring-3 focus:ring-navy-2/15';
export const butangUtama =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy px-5 py-2.5 text-[13.5px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgb(0_43_91/0.6)] transition-colors hover:bg-navy-2';
export const butangKedua =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-navy bg-white px-4 py-2 text-[13px] font-extrabold text-navy transition-colors hover:bg-navy hover:text-white';
export const butangEmas =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-kren px-5 py-2.5 text-[13.5px] font-extrabold text-navy shadow-[0_8px_18px_-10px_rgb(180_140_0/0.7)] transition-colors hover:bg-[#ffe34d]';
export const butangBahaya =
  'inline-flex items-center justify-center rounded-xl border-[1.5px] border-[#f0c9c2] bg-white px-4 py-2 text-[13px] font-bold text-[#a33a2b] transition-colors hover:bg-[#fbe9e6]';

export function Kad({ tajuk, id, children, tindakan }: { tajuk?: string; id?: string; children: React.ReactNode; tindakan?: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-32 rounded-3xl border border-line bg-white p-5 shadow-[0_14px_34px_-26px_rgb(0_43_91/0.45)] sm:p-7">
      {(tajuk || tindakan) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {tajuk && <h2 className="text-[16px] text-navy uppercase">{tajuk}</h2>}
          {tindakan}
        </div>
      )}
      {children}
    </section>
  );
}

export function Medan({ label, htmlFor, children, nota }: { label: string; htmlFor?: string; children: React.ReactNode; nota?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-bold text-ink">{label}</label>
      {children}
      {nota && <p className="mt-1 text-[12px] text-ink-2">{nota}</p>}
    </div>
  );
}

export function Pil({ children, nada = 'biasa' }: { children: React.ReactNode; nada?: 'biasa' | 'ok' | 'amaran' | 'bahaya' | 'info' }) {
  const warna = {
    biasa: 'bg-kabus text-ink ring-1 ring-inset ring-line',
    ok: 'bg-selat-muda text-selat-gelap',
    amaran: 'bg-kren-muda text-[#8a5300]',
    bahaya: 'bg-[#fbe9e6] text-[#a33a2b]',
    info: 'bg-[#e6eef8] text-navy',
  }[nada];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-bold whitespace-nowrap ${warna}`}>{children}</span>;
}

// Kotak semak jenis sijil + medan "lain-lain" (dipisahkan koma).
export function PilihSijil({ nama, terpilih, label }: { nama: string; terpilih: string[]; label: string }) {
  const lain = terpilih.filter((s) => !JENIS_SIJIL.includes(s));
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] font-bold text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {JENIS_SIJIL.map((s) => (
          <label key={s} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-semibold transition-colors hover:border-[#c4cfdb] has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white">
            <input type="checkbox" name={nama} value={s} defaultChecked={terpilih.includes(s)} className="accent-kren" />
            {s}
          </label>
        ))}
      </div>
      <input name="sijil_lain" defaultValue={lain.join(', ')} placeholder="Lain-lain (pisahkan dengan koma)" className={`${kelasInput} mt-2`} aria-label="Sijil lain" />
    </fieldset>
  );
}

export function Kosong({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border-2 border-dashed border-line bg-kabus px-4 py-8 text-center text-[13px] text-ink-2">{children}</p>;
}

export function PilihSenarai({ nama, pilihan, terpilih, label }: { nama: string; pilihan: string[]; terpilih: string[]; label: string }) {
  const semua = [...pilihan, ...terpilih.filter((t) => !pilihan.includes(t))];
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] font-bold text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {semua.map((s) => (
          <label key={s} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-semibold transition-colors hover:border-[#c4cfdb] has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white">
            <input type="checkbox" name={nama} value={s} defaultChecked={terpilih.includes(s)} className="accent-kren" />
            {s}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Penanda tender contoh demo: dibina untuk demonstrasi, bukan tender sebenar MNC.
export function LabelContoh() {
  return (
    <span title="Tender contoh untuk demo platform, bukan tender sebenar MNC" className="inline-block rounded-full border border-dashed border-[#d4a800] bg-kren-muda px-2.5 py-0.5 text-[12px] font-bold whitespace-nowrap text-[#8a5300]">
      Contoh demo
    </span>
  );
}

// Sepanduk tajuk halaman (gaya Johor Connect): biru Johor, label emas.
export function Sepanduk({ label, tajuk, sub, children }: { label: string; tajuk: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="relative mb-6 overflow-hidden rounded-3xl bg-navy px-6 py-7 text-white shadow-[0_20px_40px_-28px_rgb(0_43_91/0.9)] sm:px-9 sm:py-9">
      <span aria-hidden className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-white/[0.05]" />
      <div className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0 max-w-3xl">
          <p className="label-kecil text-kren">{label}</p>
          <h1 className="mt-2 text-[28px] leading-[1.08] break-words sm:text-[40px]">{tajuk}</h1>
          {sub && <div className="mt-2.5 text-[14.5px] leading-relaxed text-white/75">{sub}</div>}
        </div>
        {children && <div className="min-w-0">{children}</div>}
      </div>
    </header>
  );
}
