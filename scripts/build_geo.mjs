// Jana GeoJSON ringkas untuk peta daripada data terbuka DOSM + poligon zon anggaran.
// Sumber sempadan: Jabatan Perangkaan Malaysia (DOSM), repositori data-open
//   https://github.com/dosm-malaysia/data-open (datasets/geodata) — lesen CC BY 4.0
// Guna: node scripts/build_geo.mjs
import fs from 'node:fs';
import * as turf from '@turf/turf';

const rd = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url)));
const state = rd('../data-src/state.geojson');
const district = rd('../data-src/district.geojson');
const zonSrc = rd('../data-src/zon_anggaran.json');

const round = (g) => turf.truncate(g, { precision: 4, coordinates: 2, mutate: true });
// Buang pulau sangat kecil (< minKm2) sebelum dipermudah
const ringKm2 = (r) => (r.length < 4 ? 0 : turf.area(turf.polygon([r])) / 1e6);
const cleanPoly = (c) => [c[0], ...c.slice(1).filter((h) => ringKm2(h) >= 1)];
const dropSmall = (fc, minKm2) => {
  for (const f of fc.features) {
    const polys = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates];
    const keep = polys.filter((c) => ringKm2(c[0]) >= minKm2).map(cleanPoly);
    f.geometry = keep.length === 1 ? { type: 'Polygon', coordinates: keep[0] } : { type: 'MultiPolygon', coordinates: keep };
  }
  return fc;
};
const simp = (fc, tol) => round(turf.simplify(dropSmall(fc, 2), { tolerance: tol, highQuality: true }));

// Nama negeri ikut data Master
const NAMA = { 'W.P. Kuala Lumpur': 'Kuala Lumpur', 'W.P. Labuan': 'Labuan', 'W.P. Putrajaya': 'Putrajaya' };
for (const f of state.features) {
  f.properties = { negeri: NAMA[f.properties.state] ?? f.properties.state };
}
const negeri = simp(state, 0.004);

const johorDistricts = turf.featureCollection(
  district.features.filter((f) => f.properties.state === 'Johor')
    .map((f) => turf.feature(f.geometry, { daerah: f.properties.district }))
);
const daerah = simp(johorDistricts, 0.0015);

// Zon: potong mengikut sempadan negeri Johor (resolusi penuh)
const johor = state.features.find((f) => f.properties.negeri === 'Johor');
const zon = turf.featureCollection(zonSrc.zon.map((z) => {
  const poly = turf.polygon([[...z.koord, z.koord[0]]]);
  const clip = turf.intersect(turf.featureCollection([poly, johor]));
  return turf.feature(clip.geometry, { key: z.key, nama: z.nama, zonRasmi: z.zonRasmi.join('; ') });
}));
round(turf.simplify(dropSmall(zon, 0.5), { tolerance: 0.001, highQuality: true, mutate: true }));

// Titik label (dalam poligon terbesar)
const labels = (fc, prop) => turf.featureCollection(fc.features.map((f) => {
  let g = f;
  if (f.geometry.type === 'MultiPolygon') {
    const parts = f.geometry.coordinates.map((c) => turf.polygon(c));
    g = parts.sort((a, b) => turf.area(b) - turf.area(a))[0];
  }
  const p = turf.pointOnFeature(g);
  const c = turf.centroid(g);
  const pt = turf.booleanPointInPolygon(c, g) ? c : p;
  return turf.point(round(pt).geometry.coordinates, { [prop]: f.properties[prop] });
}));

const out = new URL('../public/data/', import.meta.url);
const w = (n, d) => { fs.writeFileSync(new URL(n, out), JSON.stringify(d)); console.log(n, (JSON.stringify(d).length / 1024).toFixed(0) + ' KB'); };
w('negeri.geojson', negeri);
w('negeri_label.geojson', labels(negeri, 'negeri'));
w('daerah_johor.geojson', daerah);
w('daerah_label.geojson', labels(daerah, 'daerah'));
w('zon_anggaran.geojson', zon);
w('zon_label.geojson', labels(zon, 'key'));
fs.writeFileSync(new URL('zon_meta.json', out), JSON.stringify({ nota: zonSrc._nota, zon: zonSrc.zon.map(({ koord, ...r }) => r) }, null, 1));
