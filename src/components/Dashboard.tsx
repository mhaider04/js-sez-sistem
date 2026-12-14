'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { LINGKARAN, NEGERI_LINGKARAN, muatData, countBy, fmt, pct, type Meta, type Syarikat, type ZonMeta } from '@/lib/data';
import { KELAS_DAERAH, KELAS_NEGERI, legendKelas, type ModWarna, type Pilihan } from '@/lib/peta';
import Direktori from './Direktori';
import { CartaJohorSektor, CartaSektorLingkaran, Legenda } from './Carta';

const PetaMalaysia = dynamic(() => import('./PetaMalaysia'), { ssr: false });

function Tag({ jenis }: { jenis: 'FAKTA' | 'INFERENS' | 'ANDAIAN' | 'CADANGAN' }) {
  const c = { FAKTA: 'bg-[#e6f0fc] text-[#1757ac]', INFERENS: 'bg-[#fdf0e6] text-[#a4471a]', ANDAIAN: 'bg-[#eeeaf9] text-[#4a33a8]', CADANGAN: 'bg-[#e3f6f1] text-[#00664f]' }[jenis];
  return <span className={`h-fit shrink-0 self-start rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider ${c}`}>{jenis}</span>;
}

function Kpi({ label, nilai, nota }: { label: string; nilai: string; nota: string }) {
  return (
    <div className="min-w-0 bg-white px-4 py-4 sm:px-6 sm:py-5">
      <div className="text-[13px] font-medium text-ink-2">{label}</div>
      <div className="font-display tnum mt-2 text-[30px] leading-none font-bold tracking-[-0.02em] text-navy sm:text-[44px]">{nilai}</div>
      <div className="mt-2 text-[12.5px] leading-snug text-ink-2">{nota}</div>
    </div>
  );
}

function Kad({ tajuk, sub, children, className = '' }: { tajuk: string; sub?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-line bg-white p-5 sm:p-6 ${className}`}>
      <h2 className="text-[18px] text-navy">{tajuk}</h2>
      {sub && <div className="mt-0.5 mb-4 text-[13px] text-ink-2">{sub}</div>}
      {children}
    </section>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<Syarikat[] | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [zonMeta, setZonMeta] = useState<ZonMeta | null>(null);
  const [pilihan, setPilihan] = useState<Pilihan>({ jenis: 'malaysia' });
  const [mod, setMod] = useState<ModWarna>('bilangan');
  const [tab, setTab] = useState<'sektor' | 'direktori'>('sektor');

  useEffect(() => {
    Promise.all(['syarikat.json', 'meta.json', 'zon_meta.json'].map((f) => muatData<any>(f)))
      .then(([s, m, z]) => { setData(s); setMeta(m); setZonMeta(z); });
  }, []);

  const namaZon = useMemo(() => Object.fromEntries((zonMeta?.zon ?? []).map((z) => [z.key, z.nama])), [zonMeta]);
  const sektorSemua = useMemo(() => (meta && data ? [...meta.sektorRasmi, ...(data.some((d) => d.s === 'Belum dipetakan') ? ['Belum dipetakan'] : [])] : []), [meta, data]);

  const stat = useMemo(() => {
    if (!data || !meta) return null;
    const n = data.length;
    const johor = data.filter((d) => d.ng === 'Johor');
    const hinter = data.filter((d) => ['L3', 'L4', 'L5'].includes(d.l)).length;
    const sek = countBy(data, (d) => d.s);
    const bilSektor = meta.sektorRasmi.filter((s) => (sek.get(s) ?? 0) > 0).length;
    const sekJohor = countBy(johor, (d) => d.s);
    const rendah = meta.sektorRasmi
      .filter((s) => (sek.get(s) ?? 0) >= 50)
      .map((s) => ({ s, p: (sekJohor.get(s) ?? 0) / sek.get(s)! }))
      .sort((a, b) => a.p - b.p).slice(0, 3);
    const negeri = [...countBy(data, (d) => d.ng)].sort((a, b) => b[1] - a[1]);
    return { n, si: data.filter((d) => d.si).length, johor: johor.length, hinter, bilSektor, sek, rendah, negeri, l1: data.filter((d) => d.l === 'L1').length, belum: johor.filter((d) => d.l === 'Belum ditentukan').length };
  }, [data, meta]);

  const rekodPilihan = useMemo(() => {
    if (!data) return [];
    switch (pilihan.jenis) {
      case 'malaysia': return data;
      case 'negeri': return data.filter((d) => d.ng === pilihan.nama);
      case 'daerah': return data.filter((d) => d.d === pilihan.nama);
      case 'zon': return data.filter((d) => d.z === pilihan.key);
      case 'johor-belum': return data.filter((d) => d.ng === 'Johor' && d.l === 'Belum ditentukan');
    }
  }, [data, pilihan]);

  if (!data || !meta || !stat || !zonMeta) {
    return <div className="grid h-screen place-items-center text-ink-2">Memuatkan data…</div>;
  }

  const dalamJohor = pilihan.jenis !== 'malaysia' && !(pilihan.jenis === 'negeri' && pilihan.nama !== 'Johor');
  const tajukPanel = (() => {
    switch (pilihan.jenis) {
      case 'malaysia': return { t: 'Semua negeri dalam skop', sub: 'Klik negeri pada peta untuk perincian' };
      case 'negeri': return { t: pilihan.nama, sub: `Lingkaran ${NEGERI_LINGKARAN[pilihan.nama] ?? '–'}` };
      case 'daerah': return { t: `Daerah ${pilihan.nama}`, sub: 'Johor · semua zon dan luar zon dalam daerah' };
      case 'zon': return { t: namaZon[pilihan.key], sub: 'Zon JS-SEZ (L1) · sempadan anggaran' };
      case 'johor-belum': return { t: 'Johor: zon belum ditentukan', sub: 'Rekod tanpa bandar khusus; tidak dipetakan ke daerah' };
    }
  })();
  const zonRasmi = pilihan.jenis === 'zon' ? zonMeta.zon.find((z) => z.key === pilihan.key)?.zonRasmi : null;
  const sekPilihan = countBy(rekodPilihan, (d) => d.s);
  const maksSek = Math.max(1, ...sekPilihan.values());
  const legend = legendKelas(dalamJohor ? KELAS_DAERAH : KELAS_NEGERI);
  const pembuatan = stat.sek.get('Pembuatan') ?? 0;

  const pilih = (p: Pilihan) => { setPilihan(p); };
  const btn = (aktif: boolean) => `rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${aktif ? 'bg-white text-navy shadow-sm ring-1 ring-line' : 'text-ink-2 hover:text-ink'}`;

  return (
    <main className="mx-auto max-w-[1880px] px-4 py-5 sm:px-6 lg:py-7">
      {/* Kepala */}
      <header className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pt-2">
        <div className="min-w-0 max-w-3xl">
          <p className="inline-flex rounded-full bg-selat-muda px-2.5 py-0.5 text-[12.5px] font-medium text-selat-gelap">Objektif 1 kajian JS-SEZ</p>
          <h1 className="mt-2.5 text-[30px] leading-[1.05] text-navy sm:text-[42px]">Peta pemain industri tempatan</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">Siapa pemain industri, di mana lokasinya dan dalam sektor apa. Senarai calon pembekal daripada direktori awam.</p>
        </div>
        <div className="text-[12.5px] leading-relaxed text-ink-2 sm:text-right">
          <div>Universiti Teknologi Malaysia untuk BPEN Johor</div>
          <div>Data: Master List v3 (3 Dis 2026) · Lapisan 1</div>
        </div>
      </header>

      {/* KPI */}
      <div className="mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
        <Kpi label="Jumlah syarikat dalam skop" nilai={fmt(stat.n)} nota="Calon pembekal di Malaysia (lima lingkaran)" />
        <Kpi label="Syarikat di Johor" nilai={pct(stat.johor, stat.n)} nota={`${fmt(stat.johor)} syarikat · ${fmt(stat.l1)} dalam zon JS-SEZ (L1)`} />
        <Kpi label="Syarikat hinterland" nilai={fmt(stat.hinter)} nota="L3 + L4 + L5 (Melaka, N. Sembilan, Selangor, KL, Pahang)" />
        <Kpi label="Sektor JS-SEZ diliputi" nilai={`${stat.bilSektor} / ${meta.sektorRasmi.length}`} nota={stat.sek.get('Belum dipetakan') ? `${fmt(stat.sek.get('Belum dipetakan')!)} rekod belum dipetakan ke sektor` : `Semua rekod dipetakan; ${fmt(stat.si)} oleh pasukan kajian (inferens)`} />
      </div>

      {/* Peta + panel */}
      <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <section className="relative flex h-[520px] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_12px_32px_-18px_rgb(11_37_69/0.35)] sm:h-[640px] xl:h-[720px]">
          <div className="z-10 flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
            <h2 className="mr-auto text-[17px] text-navy">
              {dalamJohor ? 'Johor: 10 daerah dan zon JS-SEZ' : 'Semenanjung Malaysia: syarikat ikut negeri'}
            </h2>
            {dalamJohor && (
              <button onClick={() => pilih({ jenis: 'malaysia' })} className="rounded-lg border border-line px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-kabus">Kembali ke Malaysia</button>
            )}
            <div className="flex rounded-lg bg-kabus p-0.5 ring-1 ring-line" role="group" aria-label="Warna peta">
              <button className={btn(mod === 'bilangan')} onClick={() => setMod('bilangan')}>Bilangan</button>
              <button className={btn(mod === 'lingkaran')} onClick={() => setMod('lingkaran')}>Lingkaran</button>
            </div>
          </div>
          <div className="relative min-h-0 flex-1">
            <PetaMalaysia syarikat={data} pilihan={pilihan} onPilih={pilih} mod={mod} namaZon={namaZon} />
            {/* Legenda */}
            <div className="absolute bottom-3 left-3 z-10 max-w-[330px] rounded-xl bg-white/95 p-3 text-[12px] shadow-[0_6px_20px_-8px_rgb(11_37_69/0.3)] ring-1 ring-line backdrop-blur">
              {mod === 'bilangan' ? (
                <>
                  <div className="mb-1.5 font-semibold">Bilangan syarikat {dalamJohor ? 'ikut daerah' : 'ikut negeri'}</div>
                  <div className="flex gap-[2px]">
                    {legend.map((l) => (
                      <div key={l.label} className="flex-1"><div className="h-2.5" style={{ background: l.warna }} /><div className="tnum mt-1 text-[11px] text-ink-2">{l.label}</div></div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-1.5 font-semibold">Lingkaran bekalan</div>
                  <ul className="space-y-0.5">
                    {LINGKARAN.slice(0, 5).map((l) => (
                      <li key={l.key} className="flex items-center gap-2"><span className="inline-block size-3 rounded-sm" style={{ background: l.warna }} /><b>{l.label}</b><span className="text-ink-2">{l.nama}</span></li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-2 flex items-center gap-2 border-t border-line pt-2 text-ink-2">
                <span className="inline-block h-3 w-5 rounded-sm border-[1.5px] border-dashed border-[#0b2340] bg-white" />
                Zon JS-SEZ: <b className="text-ink">sempadan anggaran</b>
              </div>
            </div>
            {!dalamJohor && (
              <button onClick={() => pilih({ jenis: 'negeri', nama: 'Johor' })}
                className="absolute top-3 left-3 z-10 rounded-lg bg-kren px-3.5 py-2 text-[13px] font-semibold text-navy shadow-[0_6px_16px_-6px_rgb(11_37_69/0.5)] transition-colors hover:bg-[#f0b456]">
                Zum ke Johor
              </button>
            )}
          </div>
        </section>

        {/* Panel sisi */}
        <aside className="flex h-[720px] min-h-0 min-w-0 flex-col rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="text-[12px] text-ink-2">
            <button className="hover:underline" onClick={() => pilih({ jenis: 'malaysia' })}>Malaysia</button>
            {dalamJohor && <> › <button className="hover:underline" onClick={() => pilih({ jenis: 'negeri', nama: 'Johor' })}>Johor</button></>}
          </div>
          <div className="mt-1 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[24px] leading-tight font-bold break-words text-navy">{tajukPanel.t}</h2>
              <div className="text-[13px] text-ink-2">{tajukPanel.sub}</div>
            </div>
            <div className="text-right">
              <div className="font-display tnum text-[34px] leading-none font-bold text-navy">{fmt(rekodPilihan.length)}</div>
              <div className="text-[12px] text-ink-2">syarikat · {pct(rekodPilihan.length, stat.n)} daripada jumlah</div>
            </div>
          </div>
          {zonRasmi && (
            <div className="mt-2 rounded-lg bg-selat-muda px-3 py-2 text-[12px] text-ink-2">
              Zon utama JS-SEZ berkaitan (MIDA): <b className="text-ink">{zonRasmi.join('; ')}</b>
            </div>
          )}

          <div className="mt-3 flex gap-1 border-b border-line">
            {(['sektor', 'direktori'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`-mb-px border-b-2 px-3 py-2 text-[14px] font-medium ${tab === t ? 'border-selat text-navy' : 'border-transparent text-ink-2 hover:text-ink'}`}>
                {t === 'sektor' ? 'Pecahan sektor' : 'Direktori calon pembekal'}
              </button>
            ))}
          </div>

          <div className="mt-3 flex min-h-0 flex-1 flex-col">
            {tab === 'sektor' ? (
              <div className="min-h-0 flex-1 overflow-auto pr-1">
                <ul className="space-y-[6px]">
                  {sektorSemua.map((s) => {
                    const n = sekPilihan.get(s) ?? 0;
                    return (
                      <li key={s} className="grid grid-cols-[110px_1fr_76px] sm:grid-cols-[150px_1fr_84px] items-center gap-2 text-[13px]">
                        <span className={`truncate ${s === 'Belum dipetakan' ? 'text-ink-2 italic' : ''}`}>{s}</span>
                        <span className="h-3.5 rounded-r-[4px]" style={{ width: `${(n / maksSek) * 100}%`, minWidth: n ? 2 : 0, background: s === 'Belum dipetakan' ? 'var(--color-lx)' : 'var(--color-selat)' }} />
                        <span className="tnum text-right">{n ? <>{fmt(n)} <span className="text-[11px] text-ink-2">({pct(n, rekodPilihan.length, 0)})</span></> : <span className="text-ink-2">–</span>}</span>
                      </li>
                    );
                  })}
                </ul>

                {pilihan.jenis === 'malaysia' && (
                  <div className="mt-5">
                    <h3 className="mb-2 text-[13.5px] font-semibold text-ink">Ikut negeri</h3>
                    <ul className="divide-y divide-line text-[13px]">
                      {stat.negeri.map(([ng, n]) => (
                        <li key={ng}>
                          <button onClick={() => pilih({ jenis: 'negeri', nama: ng })} className="flex w-full items-center justify-between px-1 py-1.5 hover:bg-kabus">
                            <span>{ng} <span className="text-[11px] text-ink-2">· {NEGERI_LINGKARAN[ng]}</span></span>
                            <span className="tnum">{fmt(n)} <span className="text-ink-2">({pct(n, stat.n)})</span></span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {dalamJohor && (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <h3 className="mb-2 text-[13.5px] font-semibold text-ink">Zon JS-SEZ (L1)</h3>
                      <ul className="text-[13px]">
                        {zonMeta.zon.map((z) => {
                          const n = data.filter((d) => d.z === z.key).length;
                          const aktif = pilihan.jenis === 'zon' && pilihan.key === z.key;
                          return (
                            <li key={z.key}>
                              <button onClick={() => pilih({ jenis: 'zon', key: z.key })} className={`flex w-full justify-between gap-2 rounded px-1.5 py-1 text-left hover:bg-kabus ${aktif ? 'bg-selat-muda font-semibold text-selat-gelap' : ''}`}>
                                <span>{z.nama}</span><span className="tnum">{fmt(n)}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                    <div>
                      <h3 className="mb-2 text-[13.5px] font-semibold text-ink">Daerah</h3>
                      <ul className="text-[13px]">
                        {meta.daerahJohor.map((dn) => {
                          const n = data.filter((d) => d.d === dn).length;
                          const aktif = pilihan.jenis === 'daerah' && pilihan.nama === dn;
                          return (
                            <li key={dn}>
                              <button onClick={() => pilih({ jenis: 'daerah', nama: dn })} className={`flex w-full justify-between rounded px-1.5 py-1 hover:bg-kabus ${aktif ? 'bg-selat-muda font-semibold text-selat-gelap' : ''}`}>
                                <span>{dn}</span><span className="tnum">{fmt(n)}</span>
                              </button>
                            </li>
                          );
                        })}
                        <li>
                          <button onClick={() => pilih({ jenis: 'johor-belum' })} className={`flex w-full justify-between rounded px-1.5 py-1 text-ink-2 italic hover:bg-kabus ${pilihan.jenis === 'johor-belum' ? 'bg-selat-muda font-semibold text-selat-gelap' : ''}`}>
                            <span>Zon belum ditentukan</span><span className="tnum">{fmt(stat.belum)}</span>
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Direktori rekod={rekodPilihan} sektorRasmi={meta.sektorRasmi} />
            )}
          </div>
        </aside>
      </div>

      {/* Carta sokongan */}
      <div className="mb-5 grid gap-5 xl:grid-cols-2">
        <Kad tajuk="Syarikat ikut sektor dan lingkaran" sub={<>Semua {fmt(stat.n)} syarikat dalam skop. Setiap bar menunjukkan pecahan lingkaran dalam sektor; sektor disusun ikut jumlah.</>}>
          <div className="mb-4"><Legenda /></div>
          <CartaSektorLingkaran data={data} sektor={sektorSemua} />
        </Kad>
        <Kad tajuk="Syarikat di Johor ikut sektor JS-SEZ" sub={<>{fmt(stat.johor)} syarikat di Johor; lajur kanan ialah bahagian setiap sektor yang berada di Johor.</>}>
          <CartaJohorSektor data={data} sektor={sektorSemua} />
        </Kad>
      </div>

      {/* Dapatan & penafian */}
      <div className="mb-5 grid gap-5 xl:grid-cols-[1fr_1.3fr]">
        <Kad tajuk="Dapatan awal" sub="Dikira terus daripada data; tertakluk kepada liputan sumber.">
          <ul className="space-y-3 text-[14px] leading-snug">
            <li className="flex gap-2"><Tag jenis="FAKTA" /><span>Johor mewakili <b>{pct(stat.johor, stat.n)}</b> ({fmt(stat.johor)}) daripada {fmt(stat.n)} syarikat dalam skop; {fmt(stat.l1)} berada dalam zon JS-SEZ (L1).</span></li>
            <li className="flex gap-2"><Tag jenis="FAKTA" /><span>Hinterland bekalan (L3 + L4 + L5) mempunyai <b>{fmt(stat.hinter)}</b> syarikat.</span></li>
            <li className="flex gap-2"><Tag jenis="FAKTA" /><span>Sektor Pembuatan merangkumi <b>{pct(pembuatan, stat.n)}</b> rekod.</span></li>
            <li className="flex gap-2"><Tag jenis="INFERENS" /><span>Antara sektor yang mempunyai sekurang-kurangnya 50 syarikat, bahagian di Johor paling rendah ialah {stat.rendah.map((r, i) => <span key={r.s}><b>{r.s}</b> ({(r.p * 100).toFixed(1)}%){i < stat.rendah.length - 2 ? ', ' : i === stat.rendah.length - 2 ? ' dan ' : ''}</span>)}. Ini mungkin menunjukkan pergantungan kepada pembekal luar Johor dalam sektor tersebut, tetapi perlu disahkan kerana liputan sumber tidak sekata.</span></li>
          </ul>
        </Kad>
        <Kad tajuk="Penafian dan nota liputan">
          <ul className="list-disc space-y-2 pl-5 text-[13.5px] leading-snug text-ink">
            <li>Senarai ini ialah <b>senarai calon</b> daripada direktori awam (MIDA, MPMA, MATRADE, SME Corp, JETCO dan lain-lain), <b>bukan senarai pembekal MNC yang disahkan</b>. Tiada hubungan bekalan sebenar dibayangkan.</li>
            <li>Liputan sumber tidak sekata: {pct(pembuatan, stat.n)} rekod ialah Pembuatan, dan sebahagian besarnya plastik/pembungkusan kerana MPMA antara sumber terbesar. Pahang hanya diliputi MIDA dan MPMA, jadi bilangannya tidak boleh dibandingkan secara langsung dengan negeri lain.</li>
            <li>Selangor, Kuala Lumpur dan Pahang <b>bukan sebahagian geografi JS-SEZ</b>; dimasukkan sebagai hinterland bekalan dalam negara.</li>
            <li className="flex-wrap"><Tag jenis="ANDAIAN" /> Sempadan zon JS-SEZ pada peta ialah <b>anggaran</b> (tiada GeoJSON rasmi awam). Tujuh kumpulan zon dalam data dipadankan dengan sembilan zon utama JS-SEZ yang dinamakan oleh MIDA.</li>
            {stat.si > 0 && <li><Tag jenis="INFERENS" /> {fmt(stat.si)} rekod tiada sektor JS-SEZ dalam Master List. Sektornya dipetakan oleh pasukan kajian berdasarkan kumpulan industri (dan nama syarikat bagi beberapa kes yang jelas), bukan daripada sumber asal.</li>}
            <li><Tag jenis="ANDAIAN" /> Daerah bagi rekod Johor diterbitkan daripada zon, bandar dan poskod. {fmt(stat.belum)} rekod Johor tanpa bandar khusus dipaparkan sebagai “zon belum ditentukan” dan tidak dimasukkan ke mana-mana daerah.</li>
            <li>Skop: {fmt(stat.n)} syarikat Malaysia. Tidak termasuk {fmt(meta.luarNegara)} entiti luar negara, {fmt(meta.dikecualikan['Malaysia (negeri tidak dinyatakan)'])} rekod tanpa negeri dan {fmt(meta.dikecualikan['Pulau Pinang'])} rekod Pulau Pinang (luar lingkaran). Medan kosong bermaksud data tidak tersedia, bukan “tiada”.</li>
          </ul>
        </Kad>
      </div>

      <footer className="px-1 pb-6 text-[12px] leading-relaxed text-ink-2">
        Sumber data: {meta.failSumber} (helaian Master), dijana {meta.dijana}. Sempadan negeri dan daerah: Jabatan Perangkaan Malaysia (DOSM), data terbuka, lesen CC BY 4.0.
        Nama zon JS-SEZ: MIDA (Januari 2025). Kajian Pembangunan Model Penyertaan Pemain Industri Tempatan Dalam Negara Bagi Rantaian Bekalan JS-SEZ, Universiti Teknologi Malaysia.
      </footer>
    </main>
  );
}
