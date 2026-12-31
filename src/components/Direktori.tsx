'use client';

import { useEffect, useMemo, useState } from 'react';
import { fmt, type Syarikat } from '@/lib/data';

const SAIZ_HALAMAN = 50;

export default function Direktori({ rekod }: { rekod: Syarikat[] }) {
  const [cari, setCari] = useState('');
  const [iso, setIso] = useState(false);
  const [eks, setEks] = useState(false);
  const [hal, setHal] = useState(0);

  const tapis = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return rekod
      .filter((r) => (!q || r.n.toLowerCase().includes(q) || (r.b ?? '').toLowerCase().includes(q))
        && (!iso || r.iso) && (!eks || r.eks))
      .sort((a, b) => a.n.localeCompare(b.n, 'ms'));
  }, [rekod, cari, iso, eks]);

  useEffect(() => setHal(0), [rekod, cari, iso, eks]);

  const bilHal = Math.max(1, Math.ceil(tapis.length / SAIZ_HALAMAN));
  const paparan = tapis.slice(hal * SAIZ_HALAMAN, (hal + 1) * SAIZ_HALAMAN);
  const adaTapis = cari || iso || eks;

  const pilihCls = 'h-9 min-w-0 rounded-md border border-line bg-white px-2 text-sm text-ink focus:border-navy-2 focus:outline-none focus:ring-3 focus:ring-navy-2/15';
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-2 gap-2">
        <input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari nama syarikat atau bandar…"
          aria-label="Cari syarikat" className={`${pilihCls} col-span-2`} />
        <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={iso} onChange={(e) => setIso(e.target.checked)} className="size-4 accent-navy" />ISO 9001</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={eks} onChange={(e) => setEks(e.target.checked)} className="size-4 accent-navy" />Sedia eksport</label>
          {adaTapis && (
            <button onClick={() => { setCari(''); setIso(false); setEks(false); }}
              className="font-medium text-navy underline underline-offset-2">Kosongkan tapisan</button>
          )}
          <span className="tnum ml-auto text-ink-2">{fmt(tapis.length)} rekod</span>
        </div>
      </div>

      <div className="mt-2 min-h-0 flex-1 overflow-auto rounded-md border border-line bg-white">
        {paparan.length === 0 ? (
          <p className="p-6 text-center text-sm text-ink-2">Tiada syarikat sepadan dengan tapisan ini.</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead className="sticky top-0 bg-kabus text-[12px] text-ink-2">
              <tr>
                <th className="px-3 py-2 font-semibold">Nama syarikat</th>
                <th className="px-2 py-2 font-semibold">Lokasi</th>
                <th className="px-2 py-2 font-semibold">Sektor / kumpulan industri</th>
                <th className="px-2 py-2 text-center font-semibold" title="ISO 9001 / Sedia eksport">ISO · Eks.</th>
              </tr>
            </thead>
            <tbody>
              {paparan.map((r) => (
                <tr key={r.id} className="border-t border-line align-top hover:bg-kabus">
                  <td className="px-3 py-1.5 font-medium">{r.n}<div className="text-[12px] font-normal text-ink-2">{r.src.join(' · ')}</div></td>
                  <td className="px-2 py-1.5 text-ink-2">{r.b ?? r.ng}{r.d && r.b !== r.d ? <div className="text-[12px]">Daerah {r.d}</div> : null}</td>
                  <td className="px-2 py-1.5">{r.s}{r.si && <span title="Sektor dipetakan oleh pasukan kajian berdasarkan kumpulan industri, bukan daripada sumber" className="ml-1 text-[12px] text-[#7a5200]">(inferens)</span>}<div className="text-[12px] text-ink-2">{r.k}</div></td>
                  <td className="px-2 py-1.5 text-center whitespace-nowrap">
                    <span title={r.iso ? 'ISO 9001: Ya' : 'ISO 9001: data tidak tersedia'} className={r.iso ? 'text-selat' : 'text-[#c9cfd6]'}>{r.iso ? '●' : '○'}</span>{' '}
                    <span title={r.eks ? 'Sedia eksport: Ya' : 'Sedia eksport: data tidak tersedia'} className={r.eks ? 'text-selat' : 'text-[#c9cfd6]'}>{r.eks ? '●' : '○'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between text-sm">
        <button disabled={hal === 0} onClick={() => setHal(hal - 1)} className="rounded-md border border-line bg-white px-3 py-1.5 transition-colors hover:bg-kabus disabled:opacity-40">‹ Sebelumnya</button>
        <span className="tnum text-ink-2">Halaman {hal + 1} / {bilHal}</span>
        <button disabled={hal >= bilHal - 1} onClick={() => setHal(hal + 1)} className="rounded-md border border-line bg-white px-3 py-1.5 transition-colors hover:bg-kabus disabled:opacity-40">Seterusnya ›</button>
      </div>
    </div>
  );
}
