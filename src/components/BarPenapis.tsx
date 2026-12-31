'use client';

import { kelasInput } from '@/lib/gaya';
import { NEGERI_LINGKARAN, STATUS_PKS, countBy, fmt, type Syarikat, type StatusPks } from '@/lib/data';
import type { Pilihan } from '@/lib/peta';

export type Tapisan = { sektor: string; kumpulan: string; pks: '' | StatusPks };
export const TAPISAN_KOSONG: Tapisan = { sektor: '', kumpulan: '', pks: '' };

/** Tapis rekod; `kecuali` mengabaikan satu penapis supaya bilangan pada pilihannya sendiri kekal bermakna. */
export function tapisRekod(data: Syarikat[], t: Tapisan, kecuali?: keyof Tapisan) {
  return data.filter((d) =>
    (kecuali === 'sektor' || !t.sektor || d.s === t.sektor)
    && (kecuali === 'kumpulan' || !t.kumpulan || d.k === t.kumpulan)
    && (kecuali === 'pks' || !t.pks || d.pk === t.pks));
}

export function dalamLokasi(d: Syarikat, p: Pilihan) {
  switch (p.jenis) {
    case 'malaysia': return true;
    case 'negeri': return d.ng === p.nama;
    case 'daerah': return d.d === p.nama;
    case 'zon': return d.z === p.key;
    case 'johor-belum': return d.ng === 'Johor' && d.l === 'Belum ditentukan';
  }
}

const keNilai = (p: Pilihan) =>
  p.jenis === 'malaysia' ? '' : p.jenis === 'zon' ? `zon:${p.key}` : p.jenis === 'johor-belum' ? 'johor-belum' : `${p.jenis}:${p.nama}`;
const dariNilai = (v: string): Pilihan => {
  if (!v) return { jenis: 'malaysia' };
  if (v === 'johor-belum') return { jenis: 'johor-belum' };
  const i = v.indexOf(':');
  const jenis = v.slice(0, i), nama = v.slice(i + 1);
  return jenis === 'zon' ? { jenis, key: nama } : { jenis: jenis as 'negeri' | 'daerah', nama };
};

export default function BarPenapis({ data, sektorSemua, daerahJohor, zon, tapisan, onTapisan, pilihan, onPilih }: {
  data: Syarikat[];
  sektorSemua: string[];
  daerahJohor: string[];
  zon: { key: string; nama: string }[];
  tapisan: Tapisan;
  onTapisan: (t: Tapisan) => void;
  pilihan: Pilihan;
  onPilih: (p: Pilihan) => void;
}) {
  const setempat = data.filter((d) => dalamLokasi(d, pilihan));
  const bilSektor = countBy(tapisRekod(setempat, tapisan, 'sektor'), (d) => d.s);
  const bilKumpulan = countBy(tapisRekod(setempat, tapisan, 'kumpulan'), (d) => d.k);
  const bilPks = countBy(tapisRekod(setempat, tapisan, 'pks'), (d) => d.pk);
  const semuaLokasi = tapisRekod(data, tapisan);
  const bilNegeri = countBy(semuaLokasi, (d) => d.ng);
  const bilDaerah = countBy(semuaLokasi, (d) => d.d);
  const bilZon = countBy(semuaLokasi, (d) => d.z);
  const bilBelum = semuaLokasi.filter((d) => dalamLokasi(d, { jenis: 'johor-belum' })).length;
  const jumlah = tapisRekod(setempat, tapisan).length;

  const kumpulanList = [...new Set([...bilKumpulan.keys(), ...(tapisan.kumpulan ? [tapisan.kumpulan] : [])])].sort((a, b) => a.localeCompare(b, 'ms'));
  const negeriList = Object.keys(NEGERI_LINGKARAN);
  const ada = tapisan.sektor || tapisan.kumpulan || tapisan.pks || pilihan.jenis !== 'malaysia';
  const cls = `${kelasInput} !border-transparent !py-2`;
  const Opsyen = ({ v, label, n }: { v: string; label: string; n: number }) => <option value={v} disabled={n === 0}>{label} ({fmt(n)})</option>;
  const pil = (aktif: boolean) => `rounded-full px-3 py-1 text-[12.5px] font-extrabold transition-colors ${aktif ? 'bg-navy text-white' : 'bg-white/70 text-navy enabled:hover:bg-white disabled:bg-white/35 disabled:text-navy/60'}`;

  return (
    <div role="search" aria-label="Tapis syarikat"
      className="z-20 mb-5 rounded-3xl bg-kren p-4 shadow-[0_16px_34px_-28px_rgb(140_110_0/0.9)] sm:p-5 lg:[@media(min-height:900px)]:sticky lg:[@media(min-height:900px)]:top-[calc(var(--tinggi-nav,0px)+8px)]">
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <select aria-label="Sektor JS-SEZ" className={cls} value={tapisan.sektor}
          onChange={(e) => onTapisan({ ...tapisan, sektor: e.target.value, kumpulan: '' })}>
          <option value="">Semua sektor JS-SEZ</option>
          {sektorSemua.map((s) => <Opsyen key={s} v={s} label={s} n={bilSektor.get(s) ?? 0} />)}
        </select>
        <select aria-label="Kumpulan industri" className={cls} value={tapisan.kumpulan}
          onChange={(e) => onTapisan({ ...tapisan, kumpulan: e.target.value })}>
          <option value="">Semua kumpulan industri</option>
          {kumpulanList.map((k) => <Opsyen key={k} v={k} label={k} n={bilKumpulan.get(k) ?? 0} />)}
        </select>
        <select aria-label="Lokasi" className={cls} value={keNilai(pilihan)} onChange={(e) => onPilih(dariNilai(e.target.value))}>
          <option value="">Semua lokasi</option>
          <optgroup label="Negeri">
            {negeriList.map((n) => <Opsyen key={n} v={`negeri:${n}`} label={n} n={bilNegeri.get(n) ?? 0} />)}
          </optgroup>
          <optgroup label="Zon JS-SEZ di Johor">
            {zon.map((z) => <Opsyen key={z.key} v={`zon:${z.key}`} label={z.nama} n={bilZon.get(z.key) ?? 0} />)}
          </optgroup>
          <optgroup label="Daerah di Johor">
            {daerahJohor.map((d) => <Opsyen key={d} v={`daerah:${d}`} label={d} n={bilDaerah.get(d) ?? 0} />)}
            <Opsyen v="johor-belum" label="Zon belum ditentukan" n={bilBelum} />
          </optgroup>
        </select>
        <select aria-label="Status PKS" className={cls} value={tapisan.pks}
          onChange={(e) => onTapisan({ ...tapisan, pks: e.target.value as Tapisan['pks'] })}>
          <option value="">Semua status PKS</option>
          {STATUS_PKS.map((s) => <Opsyen key={s.key} v={s.key} label={s.nama} n={bilPks.get(s.key) ?? 0} />)}
        </select>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2">
        <p className="mr-2 text-[13.5px] font-semibold text-navy" aria-live="polite">
          <span className="tnum text-[22px] leading-none font-black" data-uji="jumlah">{fmt(jumlah)}</span> syarikat
        </p>
        <button type="button" className={pil(pilihan.jenis === 'malaysia')} aria-pressed={pilihan.jenis === 'malaysia'} onClick={() => onPilih({ jenis: 'malaysia' })}>
          Semua negeri <span className="tnum">{fmt(semuaLokasi.length)}</span>
        </button>
        {negeriList.map((n) => {
          const b = bilNegeri.get(n) ?? 0;
          const aktif = (pilihan.jenis === 'negeri' && pilihan.nama === n) || (n === 'Johor' && ['daerah', 'zon', 'johor-belum'].includes(pilihan.jenis));
          return (
            <button key={n} type="button" disabled={b === 0 && !aktif} className={pil(aktif)} aria-pressed={aktif} onClick={() => onPilih({ jenis: 'negeri', nama: n })}>
              {n} <span className="tnum">{fmt(b)}</span>
            </button>
          );
        })}
        {ada && (
          <button type="button" className="ml-auto text-[12.5px] font-extrabold text-navy underline underline-offset-4"
            onClick={() => { onTapisan(TAPISAN_KOSONG); onPilih({ jenis: 'malaysia' }); }}>Set semula penapis</button>
        )}
      </div>
    </div>
  );
}
