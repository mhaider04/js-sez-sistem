'use client';

import { useMemo, useState } from 'react';
import { LINGKARAN, fmt, pct, type Syarikat } from '@/lib/data';

type Tip = { x: number; y: number; tajuk: string; baris: [string, string][] } | null;

function Tooltip({ tip }: { tip: Tip }) {
  if (!tip) return null;
  return (
    <div className="pointer-events-none fixed z-50 min-w-44 rounded-md bg-white px-3 py-2 text-[13px] shadow-lg ring-1 ring-black/10"
      style={{ left: tip.x + 14, top: tip.y + 14 }}>
      <div className="mb-1 font-semibold">{tip.tajuk}</div>
      {tip.baris.map(([a, b]) => (
        <div key={a} className="flex justify-between gap-4"><span className="text-ink-2">{a}</span><span className="tnum font-medium">{b}</span></div>
      ))}
    </div>
  );
}

export function Legenda() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-2">
      {LINGKARAN.map((l) => (
        <span key={l.key} className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm" style={{ background: l.warna }} />
          <span><b className="text-ink">{l.label}</b> {l.nama}</span>
        </span>
      ))}
    </div>
  );
}

export function CartaSektorLingkaran({ data, sektor }: { data: Syarikat[]; sektor: string[] }) {
  const [tip, setTip] = useState<Tip>(null);
  const baris = useMemo(() => {
    const r = sektor.map((s) => {
      const sub = data.filter((d) => d.s === s);
      const seg = LINGKARAN.map((l) => ({ ...l, n: sub.filter((d) => d.l === l.key).length }));
      return { s, jumlah: sub.length, seg };
    });
    return r.sort((a, b) => b.jumlah - a.jumlah);
  }, [data, sektor]);
  return (
    <div>
      <div className="mb-2 grid grid-cols-[100px_1fr_44px] sm:grid-cols-[170px_1fr_56px] gap-3 text-[11px] font-semibold uppercase tracking-wide text-ink-2"><span /><span>Komposisi lingkaran (100%)</span><span className="text-right">Jumlah</span></div>
      <div className="space-y-[7px]">
        {baris.map((b) => (
          <div key={b.s} className="grid grid-cols-[100px_1fr_44px] sm:grid-cols-[170px_1fr_56px] items-center gap-3 text-[13px]">
            <div className="truncate text-right" title={b.s}>{b.s}</div>
            <div className="flex h-[18px] w-full gap-[2px]" onMouseLeave={() => setTip(null)}>
              {b.seg.filter((x) => x.n > 0).map((x, i, arr) => (
                <div key={x.key} className="h-full"
                  style={{ flexGrow: x.n, flexBasis: 0, minWidth: 3, background: x.warna,
                    borderRadius: arr.length === 1 ? 4 : i === 0 ? '4px 0 0 4px' : i === arr.length - 1 ? '0 4px 4px 0' : 0 }}
                  onMouseMove={(e) => setTip({
                    x: e.clientX, y: e.clientY, tajuk: b.s,
                    baris: [[`${x.label} · ${x.nama}`, `${fmt(x.n)} (${pct(x.n, b.jumlah)})`], ['Jumlah sektor', fmt(b.jumlah)]],
                  })} />
              ))}
            </div>
            <div className="tnum text-right font-medium">{fmt(b.jumlah)}</div>
          </div>
        ))}
      </div>
      <Tooltip tip={tip} />
    </div>
  );
}

export function CartaJohorSektor({ data, sektor }: { data: Syarikat[]; sektor: string[] }) {
  const [tip, setTip] = useState<Tip>(null);
  const baris = useMemo(() => sektor.map((s) => {
    const sub = data.filter((d) => d.s === s);
    const j = sub.filter((d) => d.ng === 'Johor');
    return { s, johor: j.length, jumlah: sub.length, l1: j.filter((d) => d.l === 'L1').length };
  }).sort((a, b) => b.johor - a.johor), [data, sektor]);
  const maks = Math.max(...baris.map((b) => b.johor));

  return (
    <div>
      <div className="mb-2 grid grid-cols-[100px_1fr_70px] sm:grid-cols-[170px_1fr_120px] gap-3 text-[11px] font-semibold uppercase tracking-wide text-ink-2">
        <span /> <span>Bilangan di Johor</span><span className="text-right">% sektor di Johor</span>
      </div>
      <div className="space-y-[7px]">
        {baris.map((b) => (
          <div key={b.s} className="grid grid-cols-[100px_1fr_70px] sm:grid-cols-[170px_1fr_120px] items-center gap-3 text-[13px]"
            onMouseMove={(e) => setTip({
              x: e.clientX, y: e.clientY, tajuk: b.s,
              baris: [['Di Johor', fmt(b.johor)], ['  dalam zon JS-SEZ (L1)', fmt(b.l1)], ['Jumlah sektor (semua negeri)', fmt(b.jumlah)], ['% di Johor', pct(b.johor, b.jumlah)]],
            })}
            onMouseLeave={() => setTip(null)}>
            <div className="truncate text-right" title={b.s}>{b.s}</div>
            <div className="flex items-center gap-2">
              <div className="h-[18px] rounded-r-[4px]" style={{ width: `${Math.max((b.johor / maks) * 88, 0.5)}%`, background: 'var(--color-l1)' }} />
              <span className="tnum font-medium">{fmt(b.johor)}</span>
            </div>
            <div className="tnum text-right">
              {pct(b.johor, b.jumlah)}
              {b.jumlah < 50 && <span className="ml-1 text-[11px] text-ink-2" title="Kurang daripada 50 syarikat dalam sektor ini">(n={b.jumlah})</span>}
            </div>
          </div>
        ))}
      </div>
      <Tooltip tip={tip} />
    </div>
  );
}
