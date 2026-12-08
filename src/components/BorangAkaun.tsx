'use client';

import { useActionState } from 'react';
import { ciptaAkaun, setSemulaKataLaluan, tukarKataLaluan, type HasilAkaun } from '@/app/tindakan';
import { cls } from './ui';

function Hasil({ h }: { h: HasilAkaun | null }) {
  if (!h) return null;
  return (
    <div role="status" className={`mt-3 rounded-lg px-3 py-2 text-[13px] ${h.ok ? 'bg-[#e5f4ec] text-[#1f5a3b]' : 'bg-[#fbe9e6] text-[#a33a2b]'}`}>
      <p>{h.mesej}</p>
      {h.kataLaluan && (
        <dl className="mt-2 grid grid-cols-[120px_1fr] gap-1 font-mono text-[13px] text-ink">
          <dt className="font-sans text-ink-2">Nama pengguna</dt><dd className="select-all">{h.namaPengguna}</dd>
          <dt className="font-sans text-ink-2">Kata laluan</dt><dd className="select-all">{h.kataLaluan}</dd>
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
        <input id={`np-${syarikatId ?? 'p'}`} name="namaPengguna" defaultValue={cadangan} required pattern="[a-z0-9._\-]{3,40}" className={cls.input} />
        <button className={cls.utama} disabled={sibuk}>{sibuk ? 'Mencipta…' : 'Cipta akaun'}</button>
      </div>
      <p className={`${cls.bantuan} mt-1`}>Kata laluan dijana secara rawak dan dipaparkan sekali sahaja.</p>
      <Hasil h={h} />
    </form>
  );
}

export function SetSemula({ akaunId }: { akaunId: number }) {
  const [h, act, sibuk] = useActionState(setSemulaKataLaluan, null);
  return (
    <form action={act} className="inline">
      <input type="hidden" name="akaunId" value={akaunId} />
      <button className={cls.butang} disabled={sibuk}>Set semula kata laluan</button>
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
