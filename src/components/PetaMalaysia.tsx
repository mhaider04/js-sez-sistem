'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { Map as MLMap } from 'maplibre-gl';
import type * as GeoJSON from 'geojson';

type FC = GeoJSON.FeatureCollection;

if (typeof window !== 'undefined' && !window.__DATA__) {
  maplibregl.setWorkerUrl(new URL('maplibre-gl-worker.mjs', window.location.href).href);
}
import { LINGKARAN, NEGERI_LINGKARAN, fmt, muatData, type Syarikat } from '@/lib/data';
import { KELAS_DAERAH, KELAS_NEGERI, RAMP, TIADA, type ModWarna, type Pilihan } from '@/lib/peta';

const WARNA_LINGKARAN_NEGERI: Record<string, string> = {
  Johor: LINGKARAN[1].hex,
  Melaka: LINGKARAN[2].hex,
  'Negeri Sembilan': LINGKARAN[2].hex,
  Selangor: LINGKARAN[3].hex,
  'Kuala Lumpur': LINGKARAN[3].hex,
};

function stepExpr(kelas: number[]): maplibregl.ExpressionSpecification {
  return ['step', ['get', 'bil'], TIADA, kelas[0], RAMP[0], kelas[1], RAMP[1], kelas[2], RAMP[2], kelas[3], RAMP[4], kelas[4], RAMP[5]] as never;
}
const withBil = (fc: FC, prop: string, m: Map<string, number>): FC => ({
  ...fc,
  features: fc.features.map((f) => ({ ...f, properties: { ...f.properties, bil: m.get(f.properties![prop]) ?? 0 } })),
});
const PANDANGAN_MY: [number, number, number, number] = [99.6, 1.2, 104.6, 6.75];
const PANDANGAN_JOHOR: [number, number, number, number] = [102.45, 1.22, 104.45, 2.82];

const isJohor = (p: Pilihan) => p.jenis === 'daerah' || p.jenis === 'zon' || p.jenis === 'johor-belum' || (p.jenis === 'negeri' && p.nama === 'Johor');

export default function PetaMalaysia({
  syarikat, pilihan, onPilih, mod, namaZon, kelasNegeri, kelasDaerah,
}: {
  syarikat: Syarikat[];
  pilihan: Pilihan;
  onPilih: (p: Pilihan) => void;
  mod: ModWarna;
  namaZon: Record<string, string>;
  kelasNegeri: number[];
  kelasDaerah: number[];
}) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const [geo, setGeo] = useState<Record<string, FC> | null>(null);
  const [sedia, setSedia] = useState(false);
  const [tip, setTip] = useState<{ x: number; y: number; t: string; v: string } | null>(null);
  const onPilihRef = useRef(onPilih);
  onPilihRef.current = onPilih;

  const bil = useMemo(() => {
    const ng = new Map<string, number>(), d = new Map<string, number>(), z = new Map<string, number>();
    for (const s of syarikat) {
      ng.set(s.ng, (ng.get(s.ng) ?? 0) + 1);
      if (s.d) d.set(s.d, (d.get(s.d) ?? 0) + 1);
      if (s.z) z.set(s.z, (z.get(s.z) ?? 0) + 1);
    }
    return { ng, d, z };
  }, [syarikat]);

  const bilRef = useRef(bil);
  bilRef.current = bil;

  // Muat GeoJSON
  useEffect(() => {
    const f = ['negeri', 'negeri_label', 'daerah_johor', 'daerah_label', 'zon_anggaran', 'zon_label'];
    Promise.all(f.map((n) => muatData<FC>(`${n}.geojson`))).then((arr) =>
      setGeo(Object.fromEntries(f.map((n, i) => [n, arr[i]]))),
    );
  }, []);

  // Cipta peta
  useEffect(() => {
    if (!geo || !box.current) return;
    const map = new maplibregl.Map({
      container: box.current,
      style: {
        version: 8,
        sources: {},
        layers: [{ id: 'laut', type: 'background', paint: { 'background-color': '#f1f4f6' } }],
      },
      bounds: PANDANGAN_MY,
      fitBoundsOptions: { padding: 24 },
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
      minZoom: 4,
      maxZoom: 11,
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: 'Sempadan: DOSM (CC BY 4.0) · Zon JS-SEZ: sempadan anggaran' }), 'bottom-right');

    map.on('load', () => {
      map.addSource('negeri', { type: 'geojson', data: withBil(geo.negeri, 'negeri', bilRef.current.ng), promoteId: 'negeri' });
      map.addSource('daerah', { type: 'geojson', data: withBil(geo.daerah_johor, 'daerah', bilRef.current.d), promoteId: 'daerah' });
      map.addSource('zon', { type: 'geojson', data: withBil(geo.zon_anggaran, 'key', bilRef.current.z), promoteId: 'key' });

      map.addLayer({ id: 'negeri-fill', type: 'fill', source: 'negeri', paint: { 'fill-color': stepExpr(KELAS_NEGERI), 'fill-opacity': 1 } });
      map.addLayer({ id: 'negeri-line', type: 'line', source: 'negeri', paint: { 'line-color': '#ffffff', 'line-width': 1.2 } });
      map.addLayer({ id: 'daerah-fill', type: 'fill', source: 'daerah', layout: { visibility: 'none' }, paint: { 'fill-color': stepExpr(KELAS_DAERAH) } });
      map.addLayer({ id: 'daerah-line', type: 'line', source: 'daerah', layout: { visibility: 'none' }, paint: { 'line-color': '#ffffff', 'line-width': 1.5 } });
      map.addLayer({
        id: 'zon-fill', type: 'fill', source: 'zon', layout: { visibility: 'none' },
        paint: { 'fill-color': '#ffffff', 'fill-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 0.45, 0.18] },
      });
      map.addLayer({
        id: 'zon-line', type: 'line', source: 'zon', layout: { visibility: 'none' },
        paint: { 'line-color': '#c8402f', 'line-width': 2, 'line-dasharray': [2, 1.2] },
      });
      for (const s of ['negeri', 'daerah']) {
        map.addLayer({
          id: `${s}-hover`, type: 'line', source: s,
          layout: { visibility: s === 'negeri' ? 'visible' : 'none' },
          paint: { 'line-color': '#1d2730', 'line-width': ['case', ['boolean', ['feature-state', 'pilih'], false], 3, ['boolean', ['feature-state', 'hover'], false], 2, 0] },
        });
      }
      map.addLayer({
        id: 'zon-pilih', type: 'line', source: 'zon', layout: { visibility: 'none' },
        paint: { 'line-color': '#1d2730', 'line-width': ['case', ['boolean', ['feature-state', 'pilih'], false], 3, 0] },
      });
      setSedia(true);
    });

    let hover: { src: string; id: string } | null = null;
    const setHover = (h: typeof hover) => {
      if (hover) map.setFeatureState({ source: hover.src, id: hover.id }, { hover: false });
      hover = h;
      if (h) map.setFeatureState({ source: h.src, id: h.id }, { hover: true });
    };
    const lapisAktif = () => ['zon-fill', 'daerah-fill', 'negeri-fill'].filter((l) => map.getLayer(l) && map.getLayoutProperty(l, 'visibility') !== 'none');

    map.on('mousemove', (e) => {
      const f = map.queryRenderedFeatures(e.point, { layers: lapisAktif() })[0];
      if (!f) { setHover(null); setTip(null); map.getCanvas().style.cursor = ''; return; }
      const src = f.source as string;
      const id = String(f.id);
      if (!hover || hover.id !== id || hover.src !== src) setHover({ src, id });
      const b = f.properties!.bil as number;
      const nama = src === 'zon' ? `${namaZon[id] ?? id} (zon, sempadan anggaran)` : src === 'daerah' ? `Daerah ${id}` : id;
      setTip({ x: e.point.x, y: e.point.y, t: nama, v: b ? `${fmt(b)} syarikat` : (src === 'negeri' && !NEGERI_LINGKARAN[id] ? 'Tiada rekod dalam skop' : 'Tiada syarikat sepadan') });
      map.getCanvas().style.cursor = b || src !== 'negeri' ? 'pointer' : '';
    });
    map.on('mouseout', () => { setHover(null); setTip(null); });
    map.on('click', (e) => {
      const f = map.queryRenderedFeatures(e.point, { layers: lapisAktif() })[0];
      if (!f) return;
      const id = String(f.id);
      if (f.source === 'zon') onPilihRef.current({ jenis: 'zon', key: id });
      else if (f.source === 'daerah') onPilihRef.current({ jenis: 'daerah', nama: id });
      else if ((f.properties!.bil as number) > 0) onPilihRef.current({ jenis: 'negeri', nama: id });
    });

    mapRef.current = map;
    const ro = new ResizeObserver(() => map.resize());
    ro.observe(box.current);
    return () => { ro.disconnect(); map.remove(); mapRef.current = null; setSedia(false); };
  }, [geo, namaZon]);

  // Penapis berubah: kemas kini bilangan tanpa mencipta semula peta
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !sedia || !geo) return;
    const set = (id: string, d: FC) => (map.getSource(id) as maplibregl.GeoJSONSource | undefined)?.setData(d);
    set('negeri', withBil(geo.negeri, 'negeri', bil.ng));
    set('daerah', withBil(geo.daerah_johor, 'daerah', bil.d));
    set('zon', withBil(geo.zon_anggaran, 'key', bil.z));
  }, [bil, sedia, geo]);

  // Zum hanya apabila bertukar antara Malaysia dan Johor
  const pandangJohor = isJohor(pilihan);
  useEffect(() => {
    if (sedia) mapRef.current?.fitBounds(pandangJohor ? PANDANGAN_JOHOR : PANDANGAN_MY, { padding: 24, duration: 900 });
  }, [pandangJohor, sedia]);

  // Kemas kini paparan ikut pilihan & mod
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !sedia || !geo) return;
    const johor = isJohor(pilihan);
    const vis = (id: string, on: boolean) => map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
    ['daerah-fill', 'daerah-line', 'daerah-hover'].forEach((l) => vis(l, johor && mod === 'bilangan'));
    ['zon-fill', 'zon-line', 'zon-pilih'].forEach((l) => vis(l, johor || mod === 'lingkaran'));
    map.setPaintProperty('zon-fill', 'fill-color', mod === 'lingkaran' ? LINGKARAN[0].hex : '#ffffff');
    map.setPaintProperty('zon-fill', 'fill-opacity', mod === 'lingkaran'
      ? ['case', ['boolean', ['feature-state', 'hover'], false], 1, 0.85]
      : ['case', ['boolean', ['feature-state', 'hover'], false], 0.45, 0.18]);

    if (mod === 'lingkaran') {
      map.setPaintProperty('negeri-fill', 'fill-color', ['match', ['get', 'negeri'], ...Object.entries(WARNA_LINGKARAN_NEGERI).flat(), TIADA] as never);
    } else {
      map.setPaintProperty('negeri-fill', 'fill-color', stepExpr(kelasNegeri));
    }
    map.setPaintProperty('daerah-fill', 'fill-color', stepExpr(kelasDaerah));
    if (johor && mod === 'bilangan') {
      map.setPaintProperty('negeri-fill', 'fill-color', ['match', ['get', 'negeri'], 'Johor', TIADA, '#f1f3f6'] as never);
    }
    map.setPaintProperty('negeri-fill', 'fill-opacity', johor ? ['match', ['get', 'negeri'], 'Johor', 1, 0.7] : 1);

    // Keadaan "pilih"
    for (const s of ['negeri', 'daerah', 'zon']) map.removeFeatureState({ source: s });
    if (pilihan.jenis === 'negeri' && pilihan.nama !== 'Johor') map.setFeatureState({ source: 'negeri', id: pilihan.nama }, { pilih: true });
    if (pilihan.jenis === 'daerah') map.setFeatureState({ source: 'daerah', id: pilihan.nama }, { pilih: true });
    if (pilihan.jenis === 'zon') map.setFeatureState({ source: 'zon', id: pilihan.key }, { pilih: true });

    // Label HTML (tanpa pelayan fon luaran)
    markers.current.forEach((m) => m.remove());
    markers.current = [];
    const tambah = (lnglat: [number, number], html: string, cls: string) => {
      const el = document.createElement('div');
      el.className = cls;
      el.innerHTML = html;
      markers.current.push(new maplibregl.Marker({ element: el }).setLngLat(lnglat).addTo(map));
    };
    const pt = (f: GeoJSON.Feature) => (f.geometry as GeoJSON.Point).coordinates as [number, number];
    const kelasLabel = 'pointer-events-none text-center leading-tight text-[12px] font-semibold text-[#1d2730] rounded-md bg-white/85 px-1.5 py-0.5';
    if (!johor) {
      for (const f of geo.negeri_label.features) {
        const n = f.properties!.negeri as string;
        if (!NEGERI_LINGKARAN[n]) continue;
        const b = bil.ng.get(n) ?? 0;
        const off: Record<string, [number, number]> = { 'Kuala Lumpur': [0.45, 0.1], Selangor: [-0.3, 0.35] };
        const [x, y] = pt(f);
        const [dx, dy] = off[n] ?? [0, 0];
        tambah([x + dx, y + dy], `${n}<br><span class="tnum font-semibold text-[14px]">${fmt(b)}</span>`, kelasLabel);
      }
    } else {
      if (mod === 'bilangan') {
        for (const f of geo.daerah_label.features) {
          const n = f.properties!.daerah as string;
          const b = bil.d.get(n) ?? 0;
          const off: Record<string, [number, number]> = { 'Johor Bahru': [0.06, 0.2], Kulai: [-0.13, 0.13], Pontian: [-0.02, 0.05], Muar: [0.05, -0.07] };
          const [x, y] = pt(f);
          const [dx, dy] = off[n] ?? [0, 0];
          tambah([x + dx, y + dy], `${n}<br><span class="tnum font-semibold text-[13px]">${fmt(b)}</span>`, kelasLabel);
        }
      }
      for (const f of geo.zon_label.features) {
        const k = f.properties!.key as string;
        tambah(pt(f), `<span class="tnum">${fmt(bil.z.get(k) ?? 0)}</span>`,
          'pointer-events-none rounded bg-ink px-1.5 py-px text-[12px] font-semibold text-white');
      }
    }
  }, [pilihan, mod, sedia, geo, bil, kelasNegeri, kelasDaerah]);

  return (
    <div className="relative h-full w-full">
      <div ref={box} style={{ position: 'absolute', inset: 0 }} />
      {tip && (
        <div className="pointer-events-none absolute z-10 rounded-md bg-white px-3 py-2 text-sm shadow-lg ring-1 ring-black/10"
          style={{ left: tip.x + 14, top: tip.y + 14 }}>
          <div className="font-semibold">{tip.t}</div>
          <div className="tnum text-ink-2">{tip.v}</div>
        </div>
      )}
    </div>
  );
}
