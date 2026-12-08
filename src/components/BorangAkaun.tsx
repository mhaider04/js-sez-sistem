'use client';

import { useActionState } from 'react';
import { ciptaAkaun, muatkanContoh, setSemulaKataLaluan, tukarKataLaluan, type HasilAkaun } from '@/app/tindakan';
import { cls } from './ui';

function Hasil({ h }: { h: HasilAkaun | null }) {
  if (!h) return null;
  return (
    <div role="status" className={`mt-3 rounded-xl px-3.5 py-2.5 text-[13px] ring-1 ring-inset ${h.ok ? 'bg-[#e7f7ef] text-[#14532d] ring-[#c5ebd7]' : 'bg-[#fdecea] text-[#b2382a] ring-[#f6cdc7]'}`}>
      <p>{h.mesej}</p>
      {h.kataLaluan && (
        <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-mono text-[13px] text-ink">
          <dt className="font-sans text-ink-2">Nama pengguna</dt><dd className="select-all break-all">{h.namaPengguna}</dd>
          <dt className="font-sans text-ink-2">Kata laluan</dt><dd className="select-all break-all">{h.kataLaluan}</dd>
        </dl>
      )}
    </div>
  );
}

export function CiptaAkaun({ syarikatId, cadangan }: { syarikatId: string | null; cadangan: string }) {
  const [h, act, sibuk] = useActionState(ciptaAkaun, null);
  return (
    <form action={act}>
      {syarikatId && <input type="hidden" name="syarikatId" value={syarikatId} />}
      <label className={cls.label} htmlFor={`np-${syarikatId ?? 'p'}`}>Nama pengguna</label>
      <div className="mt-1 flex gap-2">
        <input id={`np-${syarikatId ?? 'p'}`} name="namaPengguna" defaultValue={cadangan} required pattern="[a-z0-9._\-]{3,40}" className={`${cls.input} min-w-0 flex-1`} />
        <button className={`${cls.utama} shrink-0 whitespace-nowrap`} disabled={sibuk}>{sibuk ? 'Mencipta…' : 'Cipta akaun'}</button>
      </div>
      <p className={`${cls.bantuan} mt-1`}>Kata laluan dijana secara rawak dan dipaparkan sekali sahaja.</p>
      <Hasil h={h} />
    </form>
  );
}

export function SetSemula({ akaunId }: { akaunId: number }) {
  const [h, act, sibuk] = useActionState(setSemulaKataLaluan, null);
  return (
    <form action={act}>
      <input type="hidden" name="akaunId" value={akaunId} />
      <button className={`${cls.butang} whitespace-nowrap`} disabled={sibuk}>Set semula kata laluan</button>
      <Hasil h={h} />
    </form>
  );
}

export function TukarKataLaluan() {
  const [h, act, sibuk] = useActionState(tukarKataLaluan, null);
  return (
    <form action={act} className="space-y-2">
      <div><label className={cls.label} htmlFor="kl-lama">Kata laluan semasa</label><input id="kl-lama" name="lama" type="password" required autoComplete="current-password" className={cls.input} /></div>
      <div><label className={cls.label} htmlFor="kl-baru">Kata laluan baharu (sekurang-kurangnya 10 aksara)</label><input id="kl-baru" name="baru" type="password" required minLength={10} autoComplete="new-password" className={cls.input} /></div>
      <div><label className={cls.label} htmlFor="kl-ulang">Ulang kata laluan baharu</label><input id="kl-ulang" name="ulang" type="password" required minLength={10} autoComplete="new-password" className={cls.input} /></div>
      <button className={cls.butang} disabled={sibuk}>Tukar kata laluan</button>
      <Hasil h={h} />
    </form>
  );
}

export function DataContoh({ ada }: { ada: number }) {
  const [h, act, sibuk] = useActionState(muatkanContoh, null);
  return (
    <div className="contents">
      <form action={act} className="flex shrink-0 flex-wrap gap-2">
        <button className={`${cls.utama} whitespace-nowrap`} disabled={sibuk}>{sibuk ? 'Memuatkan…' : ada ? 'Muat semula data contoh' : 'Muatkan data contoh'}</button>
        {ada > 0 && <button name="buang" value="1" className={`${cls.butang} whitespace-nowrap`} disabled={sibuk}>Buang data contoh</button>}
      </form>
      {h && (
        <div role="status" className={`w-full basis-full rounded-xl px-3.5 py-3 text-[13px] ring-1 ring-inset ${h.ok ? 'bg-[#e7f7ef] text-[#14532d] ring-[#c5ebd7]' : 'bg-[#fdecea] text-[#b2382a] ring-[#f6cdc7]'}`}>
          <p>{h.mesej}</p>
          {h.akaun && (
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {h.akaun.map((a) => (
                <dl key={a.namaPengguna} className="rounded-lg bg-white px-3 py-2 text-ink ring-1 ring-[#c5ebd7]">
                  <dt className="text-[11px] font-semibold text-ink-2 uppercase">Akaun {a.peranan} · {a.untuk}</dt>
                  <dd className="mt-1 font-mono text-[13px] break-all">Nama pengguna: <span className="select-all font-semibold">{a.namaPengguna}</span></dd>
                  <dd className="font-mono text-[13px] break-all">Kata laluan: <span className="select-all font-semibold">{a.kataLaluan}</span></dd>
                </dl>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
