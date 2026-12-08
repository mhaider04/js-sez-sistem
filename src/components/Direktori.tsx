'use client';

import { useEffect, useMemo, useState } from 'react';
import { fmt, type Syarikat } from '@/lib/data';

const SAIZ_HALAMAN = 50;

// Eksport senarai yang ditapis sebagai CSV (UTF-8 dengan BOM supaya Excel membaca huruf dengan betul).
function eksportCsv(rekod: Syarikat[]) {
  const q = (v: unknown) => { const x = String(v ?? ''); return /[",\n;]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; };
  const kepala = ['Nama syarikat', 'Negeri', 'Bandar', 'Daerah', 'Zon JS-SEZ', 'Lingkaran', 'Sektor', 'Kumpulan industri', 'ISO 9001', 'Sedia eksport', 'Sumber'];
  const baris = rekod.map((r) => [r.n, r.ng, r.b, r.d, r.z, r.l, r.s, r.k, r.iso ? 'Ya' : '', r.eks ? 'Ya' : '', r.src.join('; ')]);
  const teks = '\ufeff' + [kepala, ...baris].map((b) => b.map(q).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([teks], { type: 'text/csv;charset=utf-8' }));
  a.download = `direktori_pembekal_JS-SEZ_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

export default function Direktori({ rekod, sektorRasmi }: { rekod: Syarikat[]; sektorRasmi: string[] }) {
  const [cari, setCari] = useState('');
  const [sektor, setSektor] = useState('');
  const [kumpulan, setKumpulan] = useState('');
  const [iso, setIso] = useState(false);
  const [eks, setEks] = useState(false);
  const [hal, setHal] = useState(0);

  const kumpulanList = useMemo(() => [...new Set(rekod.map((r) => r.k))].sort((a, b) => a.localeCompare(b, 'ms')), [rekod]);
  const sektorList = useMemo(() => {
    const ada = new Set(rekod.map((r) => r.s));
    return [...sektorRasmi, 'Belum dipetakan'].filter((s) => ada.has(s));
  }, [rekod, sektorRasmi]);

  const tapis = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return rekod
      .filter((r) => (!q || r.n.toLowerCase().includes(q) || (r.b ?? '').toLowerCase().includes(q))
        && (!sektor || r.s === sektor) && (!kumpulan || r.k === kumpulan) && (!iso || r.iso) && (!eks || r.eks))
      .sort((a, b) => a.n.localeCompare(b.n, 'ms'));
  }, [rekod, cari, sektor, kumpulan, iso, eks]);

  useEffect(() => setHal(0), [rekod, cari, sektor, kumpulan, iso, eks]);
  useEffect(() => { if (sektor && !sektorList.includes(sektor)) setSektor(''); }, [sektorList, sektor]);
  useEffect(() => { if (kumpulan && !kumpulanList.includes(kumpulan)) setKumpulan(''); }, [kumpulanList, kumpulan]);

  const bilHal = Math.max(1, Math.ceil(tapis.length / SAIZ_HALAMAN));
  const paparan = tapis.slice(hal * SAIZ_HALAMAN, (hal + 1) * SAIZ_HALAMAN);
  const adaTapis = cari || sektor || kumpulan || iso || eks;

  const pilihCls = 'h-9 min-w-0 rounded-md border border-line bg-white px-2 text-sm text-ink focus:outline-2 focus:outline-l1';
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-2 gap-2">
        <input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari nama syarikat atau bandar…"
          aria-label="Cari syarikat" className={`${pilihCls} col-span-2`} />
        <select value={sektor} onChange={(e) => setSektor(e.target.value)} aria-label="Tapis sektor" className={pilihCls}>
          <option value="">Semua sektor</option>
          {sektorList.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={kumpulan} onChange={(e) => setKumpulan(e.target.value)} aria-label="Tapis kumpulan industri" className={pilihCls}>
          <option value="">Semua kumpulan industri</option>
          {kumpulanList.map((s) => <option key={s}>{s}</option>)}
        </select>
        <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={iso} onChange={(e) => setIso(e.target.checked)} className="size-4 accent-l1" />ISO 9001</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={eks} onChange={(e) => setEks(e.target.checked)} className="size-4 accent-l1" />Sedia eksport</label>
          {adaTapis && (
            <button onClick={() => { setCari(''); setSektor(''); setKumpulan(''); setIso(false); setEks(false); }}
              className="text-l1 underline-offset-2 hover:underline">Kosongkan tapisan</button>
          )}
          <span className="tnum ml-auto text-ink-2">{fmt(tapis.length)} rekod</span>
          <button onClick={() => eksportCsv(tapis)} disabled={tapis.length === 0} title="Muat turun senarai yang ditapis sebagai CSV"
            className="rounded-md border border-line bg-white px-2.5 py-1 text-[13px] hover:bg-[#f7f9fb] disabled:opacity-40">Eksport CSV</button>
        </div>
      </div>

      <div className="mt-2 min-h-0 flex-1 overflow-auto rounded-md border border-line bg-white">
        {paparan.length === 0 ? (
          <p className="p-6 text-center text-sm text-ink-2">Tiada syarikat sepadan dengan tapisan ini.</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead className="sticky top-0 bg-[#f7f9fb] text-[12px] text-ink-2">
              <tr>
                <th className="px-3 py-2 font-semibold">Nama syarikat</th>
                <th className="px-2 py-2 font-semibold">Lokasi</th>
                <th className="px-2 py-2 font-semibold">Sektor / kumpulan industri</th>
                <th className="px-2 py-2 text-center font-semibold" title="ISO 9001 / Sedia eksport">ISO · Eks.</th>
              </tr>
            </thead>
            <tbody>
              {paparan.map((r) => (
                <tr key={r.id} className="border-t border-line align-top hover:bg-[#f7f9fb]">
                  <td className="px-3 py-1.5 font-medium">{r.n}<div className="text-[11px] font-normal text-ink-2">{r.src.join(' · ')}</div></td>
                  <td className="px-2 py-1.5 text-ink-2">{r.b ?? r.ng}{r.d && r.b !== r.d ? <div className="text-[11px]">Daerah {r.d}</div> : null}</td>
                  <td className="px-2 py-1.5">{r.s}<div className="text-[11px] text-ink-2">{r.k}</div></td>
                  <td className="px-2 py-1.5 text-center whitespace-nowrap">
                    <span title={r.iso ? 'ISO 9001: Ya' : 'ISO 9001: data tidak tersedia'} className={r.iso ? 'text-l1' : 'text-[#c9cfd6]'}>{r.iso ? '●' : '○'}</span>{' '}
                    <span title={r.eks ? 'Sedia eksport: Ya' : 'Sedia eksport: data tidak tersedia'} className={r.eks ? 'text-l1' : 'text-[#c9cfd6]'}>{r.eks ? '●' : '○'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between text-sm">
        <button disabled={hal === 0} onClick={() => setHal(hal - 1)} className="rounded-md border border-line bg-white px-3 py-1.5 disabled:opacity-40">‹ Sebelumnya</button>
        <span className="tnum text-ink-2">Halaman {hal + 1} / {bilHal}</span>
        <button disabled={hal >= bilHal - 1} onClick={() => setHal(hal + 1)} className="rounded-md border border-line bg-white px-3 py-1.5 disabled:opacity-40">Seterusnya ›</button>
      </div>
    </div>
  );
}
