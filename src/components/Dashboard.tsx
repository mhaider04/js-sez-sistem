'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { LINGKARAN, NEGERI_LINGKARAN, STATUS_PKS, muatData, countBy, fmt, pct, type Meta, type Syarikat, type ZonMeta } from '@/lib/data';
import { KELAS_DAERAH, KELAS_NEGERI, kelasIkut, legendKelas, type ModWarna, type Pilihan } from '@/lib/peta';
import BarPenapis, { TAPISAN_KOSONG, dalamLokasi, tapisRekod, type Tapisan } from './BarPenapis';
import Direktori from './Direktori';
import { CartaJohorSektor, CartaSektorLingkaran, Legenda } from './Carta';

const PetaMalaysia = dynamic(() => import('./PetaMalaysia'), { ssr: false });

function Tag({ jenis }: { jenis: 'FAKTA' | 'INFERENS' | 'ANDAIAN' | 'CADANGAN' }) {
  const c = { FAKTA: 'bg-[#e6f0fc] text-[#1757ac]', INFERENS: 'bg-[#fdf0e6] text-[#a4471a]', ANDAIAN: 'bg-[#eeeaf9] text-[#4a33a8]', CADANGAN: 'bg-[#e3f6f1] text-[#00664f]' }[jenis];
  return <span className={`tag-${jenis} h-fit shrink-0 self-start rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider ${c}`}>{jenis}</span>;
}

function Kpi({ label, nilai, nota, utama }: { label: string; nilai: string; nota: string; utama?: boolean }) {
  return (
    <div className={`min-w-0 rounded-3xl px-5 py-5 sm:px-6 sm:py-6 ${utama ? 'bg-navy text-white shadow-[0_20px_40px_-26px_rgb(0_43_91/0.9)]' : 'border border-line bg-white shadow-[0_14px_34px_-28px_rgb(0_43_91/0.5)]'}`}>
      <div className={`label-kecil ${utama ? 'text-kren' : 'text-ink-2'}`}>{label}</div>
      <div className={`tnum mt-3 text-[30px] leading-none font-black tracking-[-0.03em] sm:text-[44px] ${utama ? 'text-white' : 'text-navy'}`}>{nilai}</div>
      <div className={`mt-2 text-[12.5px] leading-snug ${utama ? 'text-white/70' : 'text-ink-2'}`}>{nota}</div>
    </div>
  );
}

function Kad({ tajuk, sub, children, className = '' }: { tajuk: string; sub?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-3xl border border-line bg-white p-5 shadow-[0_14px_34px_-28px_rgb(0_43_91/0.5)] sm:p-7 ${className}`}>
      <h2 className="text-[16px] text-navy uppercase">{tajuk}</h2>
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
  const [tapisan, setTapisan] = useState<Tapisan>(TAPISAN_KOSONG);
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
    const hinter = data.filter((d) => ['L3', 'L4'].includes(d.l)).length;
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

  // rekodTapis: ikut penapis, semua lokasi (peta). rekodPilihan: ikut penapis dan lokasi (KPI, panel, direktori).
  const rekodTapis = useMemo(() => tapisRekod(data ?? [], tapisan), [data, tapisan]);
  const rekodPilihan = useMemo(() => rekodTapis.filter((d) => dalamLokasi(d, pilihan)), [rekodTapis, pilihan]);
  const rekodSektor = useMemo(() => tapisRekod(data ?? [], tapisan, 'sektor').filter((d) => dalamLokasi(d, pilihan)), [data, tapisan, pilihan]);
  const kelasNegeri = useMemo(() => kelasIkut(Math.max(0, ...countBy(rekodTapis, (d) => d.ng).values()), KELAS_NEGERI), [rekodTapis]);
  const kelasDaerah = useMemo(() => kelasIkut(Math.max(0, ...countBy(rekodTapis, (d) => d.d).values()), KELAS_DAERAH), [rekodTapis]);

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
  const sekPilihan = countBy(rekodSektor, (d) => d.s);
  const nPilihan = rekodPilihan.length;
  const johorPilihan = rekodPilihan.filter((d) => d.ng === 'Johor');
  const bilSektorPilihan = new Set(rekodPilihan.map((d) => d.s)).size;
  const siPilihan = rekodPilihan.filter((d) => d.si).length;
  const adaTapisan = !!(tapisan.sektor || tapisan.kumpulan || tapisan.pks);
  const adaPenapis = adaTapisan || pilihan.jenis !== 'malaysia';
  const negeriTapis = countBy(rekodTapis, (d) => d.ng);
  const namaTapisan = [tapisan.sektor, tapisan.kumpulan, STATUS_PKS.find((s) => s.key === tapisan.pks)?.nama].filter(Boolean).join(' · ');
  const maksSek = Math.max(1, ...sekPilihan.values());
  const legend = legendKelas(dalamJohor ? kelasDaerah : kelasNegeri);
  const pembuatan = stat.sek.get('Pembuatan') ?? 0;

  const pilih = (p: Pilihan) => { setPilihan(p); };
  const btn = (aktif: boolean) => `rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors ${aktif ? 'bg-navy text-white' : 'text-ink-2 hover:text-ink'}`;

  return (
    <main className="mx-auto max-w-[1880px] px-4 py-5 sm:px-6 lg:py-8">
      {/* Kepala */}
      <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <header className="relative overflow-hidden rounded-3xl border border-line bg-white px-6 py-8 shadow-[0_14px_34px_-28px_rgb(0_43_91/0.5)] sm:px-10 sm:py-10">
          <span aria-hidden className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-kabus" />
          <div className="relative max-w-3xl">
            <p className="label-kecil inline-flex rounded-md border border-line bg-kabus px-2.5 py-1 text-navy">Paparan BPENJ · Objektif 1 kajian</p>
            <h1 className="mt-4 text-[34px] leading-[1.08] tracking-[-0.035em] text-navy sm:text-[54px]">
              Peta pemain industri<br /><span className="serlah">rantaian bekalan JS-SEZ</span>
            </h1>
            <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-2">Siapa pemain industri tempatan, di mana lokasinya dan dalam sektor apa. Senarai calon pembekal daripada direktori awam, dipetakan ikut negeri, daerah dan zon JS‑SEZ.</p>
          </div>
        </header>
        <aside className="flex min-w-0 flex-col rounded-3xl bg-navy p-6 text-white shadow-[0_20px_40px_-26px_rgb(0_43_91/0.9)] sm:p-8">
          <p className="label-kecil text-kren">Padanan PKS–MNC</p>
          <h2 className="mt-2 text-[24px] leading-tight">Dari peta kepada peluang bekalan</h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-white/70">MNC membuka tender keperluan; PKS melihat tender dalam kategori bekalannya dan menyatakan minat. Padanan ialah padanan potensi untuk semakan manusia.</p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            <a href="/padanan/tender/" className="rounded-xl bg-kren px-4 py-3 text-center text-[13.5px] font-extrabold text-navy transition-colors hover:bg-[#ffe34d]">Lihat tender MNC</a>
            <a href="/padanan/pks/" className="rounded-xl bg-white/10 px-4 py-3 text-center text-[13.5px] font-extrabold text-white ring-1 ring-white/20 transition-colors hover:bg-white/15">Paparan PKS</a>
          </div>
          <div className="flex-1" />
          <div className="mt-6 border-t border-white/10 pt-4 text-[12px] leading-relaxed text-white/60">
            <div>Universiti Teknologi Malaysia untuk BPEN Johor</div>
            <div>Data: Master List (15 Dis 2026) · Lapisan 1</div>
          </div>
        </aside>
      </div>

      <BarPenapis data={data} sektorSemua={sektorSemua} daerahJohor={meta.daerahJohor} zon={zonMeta.zon}
        tapisan={tapisan} onTapisan={setTapisan} pilihan={pilihan} onPilih={setPilihan} />

      {/* KPI */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Kpi utama label={adaPenapis ? 'Syarikat sepadan penapis' : 'Jumlah syarikat dalam skop'} nilai={fmt(nPilihan)} nota={adaPenapis ? `${pct(nPilihan, stat.n)} daripada ${fmt(stat.n)} syarikat dalam skop` : 'Calon pembekal di Malaysia (lima negeri)'} />
        <Kpi label="Syarikat di Johor" nilai={pct(johorPilihan.length, nPilihan)} nota={`${fmt(johorPilihan.length)} syarikat · ${fmt(johorPilihan.filter((d) => d.l === 'L1').length)} dalam zon JS-SEZ (L1)`} />
        <Kpi label="Syarikat hinterland" nilai={fmt(rekodPilihan.filter((d) => d.l === 'L3' || d.l === 'L4').length)} nota="L3 + L4 (Melaka, N. Sembilan, Selangor, KL)" />
        <Kpi label="Sektor JS-SEZ diliputi" nilai={`${bilSektorPilihan} / ${meta.sektorRasmi.length}`} nota={siPilihan ? `Semua rekod dipetakan; ${fmt(siPilihan)} oleh pasukan kajian (inferens)` : 'Semua rekod dipetakan ke sektor'} />
      </div>

      {/* Peta + panel */}
      <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <section className="relative flex h-[520px] flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-[0_14px_34px_-24px_rgb(0_43_91/0.5)] sm:h-[640px] xl:h-[720px]">
          <div className="z-10 flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
            <h2 className="mr-auto text-[15px] text-navy uppercase">
              {dalamJohor ? 'Johor: 10 daerah dan zon JS-SEZ' : 'Semenanjung Malaysia: syarikat ikut negeri'}
            </h2>
            {dalamJohor && (
              <button onClick={() => pilih({ jenis: 'malaysia' })} className="rounded-full border-[1.5px] border-navy px-3.5 py-1.5 text-[12.5px] font-extrabold text-navy transition-colors hover:bg-navy hover:text-white">Kembali ke Malaysia</button>
            )}
            <div className="flex rounded-full bg-kabus p-1 ring-1 ring-line" role="group" aria-label="Warna peta">
              <button className={btn(mod === 'bilangan')} onClick={() => setMod('bilangan')}>Bilangan</button>
              <button className={btn(mod === 'lingkaran')} onClick={() => setMod('lingkaran')}>Lingkaran</button>
            </div>
          </div>
          <div className="relative min-h-0 flex-1">
            <PetaMalaysia syarikat={rekodTapis} pilihan={pilihan} onPilih={pilih} mod={mod} namaZon={namaZon} kelasNegeri={kelasNegeri} kelasDaerah={kelasDaerah} />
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
                    {LINGKARAN.filter((l) => l.key !== 'Belum ditentukan').map((l) => (
                      <li key={l.key} className="flex items-center gap-2"><span className="inline-block size-3 rounded-sm" style={{ background: l.warna }} /><b>{l.label}</b><span className="text-ink-2">{l.nama}</span></li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-2 flex items-center gap-2 border-t border-line pt-2 text-ink-2">
                <span className="inline-block h-3 w-5 rounded-sm border-[1.5px] border-dashed border-[#d4a800] bg-white" />
                Zon JS-SEZ: <b className="text-ink">sempadan anggaran</b>
              </div>
            </div>
            {!dalamJohor && (
              <button onClick={() => pilih({ jenis: 'negeri', nama: 'Johor' })}
                className="absolute top-3 left-3 z-10 rounded-xl bg-kren px-4 py-2.5 text-[13px] font-extrabold text-navy shadow-[0_8px_18px_-8px_rgb(0_43_91/0.55)] transition-colors hover:bg-[#ffe34d]">
                Zum ke Johor
              </button>
            )}
          </div>
        </section>

        {/* Panel sisi */}
        <aside className="flex h-[720px] min-h-0 min-w-0 flex-col rounded-3xl border border-line bg-white p-5 shadow-[0_14px_34px_-28px_rgb(0_43_91/0.5)] sm:p-7">
          <div className="text-[12px] text-ink-2">
            <button className="hover:underline" onClick={() => pilih({ jenis: 'malaysia' })}>Malaysia</button>
            {dalamJohor && <> › <button className="hover:underline" onClick={() => pilih({ jenis: 'negeri', nama: 'Johor' })}>Johor</button></>}
          </div>
          <div className="mt-1 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[26px] leading-tight break-words text-navy">{tajukPanel.t}</h2>
              <div className="text-[13px] text-ink-2">{tajukPanel.sub}</div>
              {namaTapisan && <div className="mt-1 text-[12.5px] font-semibold break-words text-navy">Ditapis: {namaTapisan}</div>}
            </div>
            <div className="text-right">
              <div className="tnum text-[36px] leading-none font-black text-navy">{fmt(rekodPilihan.length)}</div>
              <div className="text-[12px] text-ink-2">syarikat · {pct(rekodPilihan.length, stat.n)} daripada jumlah</div>
            </div>
          </div>
          {zonRasmi && (
            <div className="mt-2 rounded-xl bg-kren-muda px-3 py-2 text-[12px] text-ink-2">
              Zon utama JS-SEZ berkaitan (MIDA): <b className="text-ink">{zonRasmi.join('; ')}</b>
            </div>
          )}

          <div className="mt-3 flex gap-1 border-b border-line">
            {(['sektor', 'direktori'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`-mb-px border-b-2 px-3 py-2 text-[14px] font-medium ${tab === t ? 'border-navy font-extrabold text-navy' : 'border-transparent text-ink-2 hover:text-ink'}`}>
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
                      <li key={s}>
                        <button type="button" disabled={!n && tapisan.sektor !== s} aria-pressed={tapisan.sektor === s} title={tapisan.sektor === s ? 'Buang tapisan sektor' : `Tapis: ${s}`}
                          onClick={() => setTapisan({ ...tapisan, sektor: tapisan.sektor === s ? '' : s, kumpulan: '' })}
                          className={`grid w-full grid-cols-[110px_1fr_76px] items-center gap-2 rounded text-left text-[13px] enabled:hover:bg-kabus sm:grid-cols-[150px_1fr_84px] ${tapisan.sektor && tapisan.sektor !== s ? 'opacity-45' : ''} ${tapisan.sektor === s ? 'font-bold text-navy' : ''}`}>
                        <span className={`truncate ${s === 'Belum dipetakan' ? 'text-ink-2 italic' : ''}`}>{s}</span>
                        <span className="h-3.5 rounded-r-[4px]" style={{ width: `${(n / maksSek) * 100}%`, minWidth: n ? 2 : 0, background: s === 'Belum dipetakan' ? 'var(--color-lx)' : 'var(--color-navy)' }} />
                        <span className="tnum text-right">{n ? <>{fmt(n)} <span className="text-[11px] text-ink-2">({pct(n, rekodSektor.length, 0)})</span></> : <span className="text-ink-2">–</span>}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {pilihan.jenis === 'malaysia' && (
                  <div className="mt-5">
                    <h3 className="mb-2 text-[13.5px] font-semibold text-ink">Ikut negeri</h3>
                    <ul className="divide-y divide-line text-[13px]">
                      {stat.negeri.map(([ng]) => [ng, negeriTapis.get(ng) ?? 0] as const).map(([ng, n]) => (
                        <li key={ng}>
                          <button onClick={() => pilih({ jenis: 'negeri', nama: ng })} className="flex w-full items-center justify-between px-1 py-1.5 hover:bg-kabus">
                            <span>{ng} <span className="text-[11px] text-ink-2">· {NEGERI_LINGKARAN[ng]}</span></span>
                            <span className="tnum">{fmt(n)} <span className="text-ink-2">({pct(n, rekodTapis.length)})</span></span>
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
                          const n = rekodTapis.filter((d) => d.z === z.key).length;
                          const aktif = pilihan.jenis === 'zon' && pilihan.key === z.key;
                          return (
                            <li key={z.key}>
                              <button onClick={() => pilih({ jenis: 'zon', key: z.key })} className={`flex w-full justify-between gap-2 rounded px-1.5 py-1 text-left hover:bg-kabus ${aktif ? 'bg-kren-muda font-bold text-navy' : ''}`}>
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
                          const n = rekodTapis.filter((d) => d.d === dn).length;
                          const aktif = pilihan.jenis === 'daerah' && pilihan.nama === dn;
                          return (
                            <li key={dn}>
                              <button onClick={() => pilih({ jenis: 'daerah', nama: dn })} className={`flex w-full justify-between rounded px-1.5 py-1 hover:bg-kabus ${aktif ? 'bg-kren-muda font-bold text-navy' : ''}`}>
                                <span>{dn}</span><span className="tnum">{fmt(n)}</span>
                              </button>
                            </li>
                          );
                        })}
                        <li>
                          <button onClick={() => pilih({ jenis: 'johor-belum' })} className={`flex w-full justify-between rounded px-1.5 py-1 text-ink-2 italic hover:bg-kabus ${pilihan.jenis === 'johor-belum' ? 'bg-kren-muda font-bold text-navy' : ''}`}>
                            <span>Zon belum ditentukan</span><span className="tnum">{fmt(rekodTapis.filter((d) => dalamLokasi(d, { jenis: 'johor-belum' })).length)}</span>
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Direktori rekod={rekodPilihan} />
            )}
          </div>
        </aside>
      </div>

      {/* Carta sokongan */}
      <div className="mb-5 grid gap-5 xl:grid-cols-2">
        <Kad tajuk="Syarikat ikut sektor dan lingkaran" sub={<>{adaPenapis ? <>{fmt(nPilihan)} syarikat sepadan penapis.</> : <>Semua {fmt(stat.n)} syarikat dalam skop.</>} Setiap bar menunjukkan pecahan lingkaran dalam sektor; sektor disusun ikut jumlah.</>}>
          <div className="mb-4"><Legenda /></div>
          <CartaSektorLingkaran data={rekodPilihan} sektor={sektorSemua} />
        </Kad>
        <Kad tajuk="Syarikat di Johor ikut sektor JS-SEZ" sub={<>{fmt(negeriTapis.get('Johor') ?? 0)} syarikat di Johor{adaTapisan ? ' selepas ditapis' : ''} (tidak ikut penapis lokasi); lajur kanan ialah bahagian setiap sektor yang berada di Johor.</>}>
          <CartaJohorSektor data={rekodTapis} sektor={sektorSemua} />
        </Kad>
      </div>

      {/* Dapatan & penafian */}
      <div className="mb-5 grid gap-5 xl:grid-cols-[1fr_1.3fr]">
        <Kad tajuk="Dapatan awal" sub={`Dikira daripada keseluruhan ${fmt(stat.n)} syarikat, tanpa penapis; tertakluk kepada liputan sumber.`}>
          <ul className="space-y-3 text-[14px] leading-snug [&>li]:rounded-r-xl [&>li]:border-l-4 [&>li]:px-4 [&>li]:py-3 [&>li:has(.tag-FAKTA)]:border-navy [&>li:has(.tag-FAKTA)]:bg-[#eef3fa] [&>li:has(.tag-INFERENS)]:border-kren [&>li:has(.tag-INFERENS)]:bg-kren-muda/60">
            <li className="flex gap-2"><Tag jenis="FAKTA" /><span>Johor mewakili <b>{pct(stat.johor, stat.n)}</b> ({fmt(stat.johor)}) daripada {fmt(stat.n)} syarikat dalam skop; {fmt(stat.l1)} berada dalam zon JS-SEZ (L1).</span></li>
            <li className="flex gap-2"><Tag jenis="FAKTA" /><span>Hinterland bekalan (L3 + L4) mempunyai <b>{fmt(stat.hinter)}</b> syarikat.</span></li>
            <li className="flex gap-2"><Tag jenis="FAKTA" /><span>Sektor Pembuatan merangkumi <b>{pct(pembuatan, stat.n)}</b> rekod.</span></li>
            <li className="flex gap-2"><Tag jenis="INFERENS" /><span>Antara sektor yang mempunyai sekurang-kurangnya 50 syarikat, bahagian di Johor paling rendah ialah {stat.rendah.map((r, i) => <span key={r.s}><b>{r.s}</b> ({(r.p * 100).toFixed(1)}%){i < stat.rendah.length - 2 ? ', ' : i === stat.rendah.length - 2 ? ' dan ' : ''}</span>)}. Ini mungkin menunjukkan pergantungan kepada pembekal luar Johor dalam sektor tersebut, tetapi perlu disahkan kerana liputan sumber tidak sekata.</span></li>
          </ul>
        </Kad>
        <Kad tajuk="Penafian dan nota liputan">
          <ul className="list-disc space-y-2 pl-5 text-[13.5px] leading-snug text-ink">
            <li>Senarai ini ialah <b>senarai calon</b> daripada direktori awam (MIDA, MPMA, MATRADE, SME Corp, JETCO dan lain-lain), <b>bukan senarai pembekal MNC yang disahkan</b>. Tiada hubungan bekalan sebenar dibayangkan.</li>
            <li>Liputan sumber tidak sekata: {pct(pembuatan, stat.n)} rekod ialah Pembuatan, dan sebahagian besarnya plastik/pembungkusan kerana MPMA antara sumber terbesar.</li>
            <li>Selangor dan Kuala Lumpur <b>bukan sebahagian geografi JS-SEZ</b>; dimasukkan sebagai hinterland bekalan dalam negara.</li>
            <li className="flex-wrap"><Tag jenis="ANDAIAN" /> Sempadan zon JS-SEZ pada peta ialah <b>anggaran</b> (tiada GeoJSON rasmi awam). Tujuh kumpulan zon dalam data dipadankan dengan sembilan zon utama JS-SEZ yang dinamakan oleh MIDA.</li>
            {stat.si > 0 && <li><Tag jenis="INFERENS" /> {fmt(stat.si)} rekod tiada sektor JS-SEZ dalam sumber asal. Sektornya dipetakan oleh pasukan kajian berdasarkan kumpulan industri (dan nama syarikat bagi beberapa kes yang jelas), bukan oleh direktori sumber.</li>}
            <li><Tag jenis="ANDAIAN" /> Daerah bagi rekod Johor diterbitkan daripada zon, bandar dan poskod. {fmt(stat.belum)} rekod Johor tanpa bandar khusus dipaparkan sebagai “zon belum ditentukan” dan tidak dimasukkan ke mana-mana daerah.</li>
            <li>Status PKS ialah status <b>mengikut direktori sumber</b> (PMKS, MATRADE dan Direktori v3), belum disahkan oleh kajian. {pct(data.filter((d) => d.pk === 'belum').length, stat.n)} rekod tiada maklumat status.</li>
            <li>Skop: {fmt(stat.n)} syarikat dalam lima negeri (Johor, Melaka, Negeri Sembilan, Selangor dan Kuala Lumpur). Tidak termasuk {fmt(meta.luarNegara)} entiti luar negara{Object.entries(meta.dikecualikan).map(([ng, n]) => ` dan ${fmt(n)} rekod ${ng}`).join('')}. Medan kosong bermaksud data tidak tersedia, bukan “tiada”.</li>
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
