import { JENIS_SIJIL } from '@/lib/profil';

export const kelasInput =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-[14px] outline-none focus:border-[#257de0] focus:ring-2 focus:ring-[#257de0]/20';
export const butangUtama =
  'inline-flex items-center justify-center rounded-lg bg-navy px-4 py-2 text-[13.5px] font-semibold text-white transition hover:bg-[#16395f]';
export const butangKedua =
  'inline-flex items-center justify-center rounded-lg border border-line bg-white px-3 py-1.5 text-[13px] font-medium text-ink transition hover:bg-[#f0f3f7]';
export const butangBahaya =
  'inline-flex items-center justify-center rounded-lg border border-[#f0c9c2] bg-white px-3 py-1.5 text-[13px] font-medium text-[#a33a2b] transition hover:bg-[#fbe9e6]';

export function Kad({ tajuk, id, children, tindakan }: { tajuk?: string; id?: string; children: React.ReactNode; tindakan?: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16 rounded-xl border border-line bg-white p-5 shadow-[0_1px_2px_rgb(14_42_71/0.04)]">
      {(tajuk || tindakan) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {tajuk && <h2 className="text-[16px] font-semibold text-navy">{tajuk}</h2>}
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
    biasa: 'bg-[#eef1f5] text-ink',
    ok: 'bg-[#e5f4ec] text-[#1f7a4d]',
    amaran: 'bg-[#fdf2dc] text-[#9a6200]',
    bahaya: 'bg-[#fbe9e6] text-[#a33a2b]',
    info: 'bg-[#e8eefa] text-[#3d5a99]',
  }[nada];
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[12px] font-medium whitespace-nowrap ${warna}`}>{children}</span>;
}

// Kotak semak jenis sijil + medan "lain-lain" (dipisahkan koma).
export function PilihSijil({ nama, terpilih, label }: { nama: string; terpilih: string[]; label: string }) {
  const lain = terpilih.filter((s) => !JENIS_SIJIL.includes(s));
  return (
    <fieldset>
      <legend className="mb-1.5 text-[13px] font-medium text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {JENIS_SIJIL.map((s) => (
          <label key={s} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[13px] has-[:checked]:border-[#257de0] has-[:checked]:bg-[#eaf3fd]">
            <input type="checkbox" name={nama} value={s} defaultChecked={terpilih.includes(s)} className="accent-[#257de0]" />
            {s}
          </label>
        ))}
      </div>
      <input name="sijil_lain" defaultValue={lain.join(', ')} placeholder="Lain-lain (pisahkan dengan koma)" className={`${kelasInput} mt-2`} aria-label="Sijil lain" />
    </fieldset>
  );
}

export function Kosong({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed border-line bg-[#fafbfc] px-4 py-6 text-center text-[13px] text-ink-2">{children}</p>;
}

export function PilihSenarai({ nama, pilihan, terpilih, label }: { nama: string; pilihan: string[]; terpilih: string[]; label: string }) {
  const semua = [...pilihan, ...terpilih.filter((t) => !pilihan.includes(t))];
  return (
    <fieldset>
      <legend className="mb-1.5 text-[13px] font-medium text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {semua.map((s) => (
          <label key={s} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[13px] has-[:checked]:border-[#257de0] has-[:checked]:bg-[#eaf3fd]">
            <input type="checkbox" name={nama} value={s} defaultChecked={terpilih.includes(s)} className="accent-[#257de0]" />
            {s}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
