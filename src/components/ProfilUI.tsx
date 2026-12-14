import { JENIS_SIJIL } from '@/lib/profil';

export const kelasInput =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-[14px] outline-none transition-colors placeholder:text-ink-2/60 hover:border-[#c4cfdb] focus:border-selat focus:ring-3 focus:ring-selat/15';
export const butangUtama =
  'inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-[13.5px] font-semibold text-white shadow-[0_1px_0_rgb(255_255_255/0.08)_inset,0_1px_2px_rgb(11_37_69/0.25)] transition-colors hover:bg-navy-2';
export const butangKedua =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[13px] font-medium text-ink transition-colors hover:border-[#c4cfdb] hover:bg-kabus';
export const butangBahaya =
  'inline-flex items-center justify-center rounded-lg border border-[#f0c9c2] bg-white px-3 py-1.5 text-[13px] font-medium text-[#a33a2b] transition-colors hover:bg-[#fbe9e6]';

export function Kad({ tajuk, id, children, tindakan }: { tajuk?: string; id?: string; children: React.ReactNode; tindakan?: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-32 rounded-2xl border border-line bg-white p-5 sm:p-6">
      {(tajuk || tindakan) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {tajuk && <h2 className="text-[17px] text-navy">{tajuk}</h2>}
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
      <label htmlFor={htmlFor} className="mb-1 block text-[13px] font-medium text-ink">{label}</label>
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
    info: 'bg-[#e7edf6] text-navy-2',
  }[nada];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap ${warna}`}>{children}</span>;
}

// Kotak semak jenis sijil + medan "lain-lain" (dipisahkan koma).
export function PilihSijil({ nama, terpilih, label }: { nama: string; terpilih: string[]; label: string }) {
  const lain = terpilih.filter((s) => !JENIS_SIJIL.includes(s));
  return (
    <fieldset>
      <legend className="mb-1.5 text-[13px] font-medium text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {JENIS_SIJIL.map((s) => (
          <label key={s} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[13px] transition-colors hover:border-[#c4cfdb] has-[:checked]:border-selat has-[:checked]:bg-selat-muda has-[:checked]:text-selat-gelap">
            <input type="checkbox" name={nama} value={s} defaultChecked={terpilih.includes(s)} className="accent-selat" />
            {s}
          </label>
        ))}
      </div>
      <input name="sijil_lain" defaultValue={lain.join(', ')} placeholder="Lain-lain (pisahkan dengan koma)" className={`${kelasInput} mt-2`} aria-label="Sijil lain" />
    </fieldset>
  );
}

export function Kosong({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line bg-kabus px-4 py-7 text-center text-[13px] text-ink-2">{children}</p>;
}

export function PilihSenarai({ nama, pilihan, terpilih, label }: { nama: string; pilihan: string[]; terpilih: string[]; label: string }) {
  const semua = [...pilihan, ...terpilih.filter((t) => !pilihan.includes(t))];
  return (
    <fieldset>
      <legend className="mb-1.5 text-[13px] font-medium text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {semua.map((s) => (
          <label key={s} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[13px] transition-colors hover:border-[#c4cfdb] has-[:checked]:border-selat has-[:checked]:bg-selat-muda has-[:checked]:text-selat-gelap">
            <input type="checkbox" name={nama} value={s} defaultChecked={terpilih.includes(s)} className="accent-selat" />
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
    <span title="Tender contoh untuk demo platform, bukan tender sebenar MNC" className="inline-block rounded-full border border-dashed border-kren bg-kren-muda px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap text-[#8a5300]">
      Contoh demo
    </span>
  );
}
