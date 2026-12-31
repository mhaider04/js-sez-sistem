import { JENIS_SIJIL } from '@/lib/profil';
import { kelasInput } from '@/lib/gaya';
export { kelasInput };

const butang = 'inline-flex items-center justify-center gap-1.5 rounded-md text-[14px] font-semibold transition-colors ';
export const butangUtama = `${butang}bg-navy px-4 py-2.5 text-white hover:bg-navy-2`;
export const butangKedua = `${butang}border border-[#b4c0ca] bg-white px-4 py-2 text-navy hover:border-navy hover:bg-biru-muda`;
export const butangBahaya = `${butang}border border-[#e3c4be] bg-white px-4 py-2 text-[#a13325] hover:bg-[#f9e9e6]`;

export function Kad({ tajuk, id, children, tindakan }: { tajuk?: string; id?: string; children: React.ReactNode; tindakan?: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-32 rounded-md border border-line bg-white p-5 sm:p-6">
      {(tajuk || tindakan) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {tajuk && <h2 className="text-[18px]">{tajuk}</h2>}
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
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-semibold text-ink">{label}</label>
      {children}
      {nota && <p className="mt-1 text-[12px] text-ink-2">{nota}</p>}
    </div>
  );
}

export function Pil({ children, nada = 'biasa' }: { children: React.ReactNode; nada?: 'biasa' | 'ok' | 'amaran' | 'bahaya' | 'info' }) {
  const warna = {
    biasa: 'bg-kabus text-ink ring-1 ring-inset ring-line',
    ok: 'bg-selat-muda text-selat-gelap',
    amaran: 'bg-ambar-muda text-[#7a5200]',
    bahaya: 'bg-[#f9e9e6] text-[#a13325]',
    info: 'bg-biru-muda text-navy',
  }[nada];
  return <span className={`inline-block rounded px-2 py-0.5 text-[12.5px] font-medium whitespace-nowrap ${warna}`}>{children}</span>;
}

// Kotak semak jenis sijil + medan "lain-lain" (dipisahkan koma).
export function PilihSijil({ nama, terpilih, label }: { nama: string; terpilih: string[]; label: string }) {
  const lain = terpilih.filter((s) => !JENIS_SIJIL.includes(s));
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] font-semibold text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {JENIS_SIJIL.map((s) => (
          <label key={s} className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line bg-white px-3 py-1.5 text-[13.5px] font-medium transition-colors hover:border-[#b4c0ca] has-[:checked]:border-navy has-[:checked]:bg-biru-muda has-[:checked]:text-navy">
            <input type="checkbox" name={nama} value={s} defaultChecked={terpilih.includes(s)} className="accent-navy" />
            {s}
          </label>
        ))}
      </div>
      <input name="sijil_lain" defaultValue={lain.join(', ')} placeholder="Lain-lain (pisahkan dengan koma)" className={`${kelasInput} mt-2`} aria-label="Sijil lain" />
    </fieldset>
  );
}

export function Kosong({ children }: { children: React.ReactNode }) {
  return <p className="rounded-md border border-dashed border-line bg-kabus px-4 py-8 text-center text-[13px] text-ink-2">{children}</p>;
}

export function PilihSenarai({ nama, pilihan, terpilih, label }: { nama: string; pilihan: string[]; terpilih: string[]; label: string }) {
  const semua = [...pilihan, ...terpilih.filter((t) => !pilihan.includes(t))];
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] font-semibold text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {semua.map((s) => (
          <label key={s} className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line bg-white px-3 py-1.5 text-[13.5px] font-medium transition-colors hover:border-[#b4c0ca] has-[:checked]:border-navy has-[:checked]:bg-biru-muda has-[:checked]:text-navy">
            <input type="checkbox" name={nama} value={s} defaultChecked={terpilih.includes(s)} className="accent-navy" />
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
    <span title="Tender contoh untuk demo platform, bukan tender sebenar MNC" className="inline-block rounded border border-dashed border-[#a9b4bd] bg-white px-2 py-0.5 text-[12.5px] font-medium whitespace-nowrap text-ink-2">
      Contoh demo
    </span>
  );
}

// Kepala halaman: tajuk, penerangan ringkas dan ringkasan angka.
export function Sepanduk({ label, tajuk, sub, children }: { label: string; tajuk: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-line pb-5">
      <div className="min-w-0 max-w-3xl">
        <h1 className="text-[28px] leading-tight break-words sm:text-[32px]">{tajuk}</h1>
        {sub && <div className="mt-2 text-[15px] leading-relaxed text-ink-2">{sub}</div>}
        <p className="label-kecil mt-2 text-ink-2">{label}</p>
      </div>
      {children && <div className="min-w-0">{children}</div>}
    </header>
  );
}
