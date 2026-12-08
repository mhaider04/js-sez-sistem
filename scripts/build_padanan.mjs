// Bina halaman Padanan PKS–MNC: templates/padanan.html + data-src/padanan.json -> public/padanan-app.html
// Data padanan tidak mengandungi nama, emel atau telefon responden (lihat scripts/build_padanan_data.py).
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const t = fs.readFileSync(new URL('templates/padanan.html', root), 'utf8');
const d = JSON.parse(fs.readFileSync(new URL('data-src/padanan.json', root), 'utf8'));

// Keluarkan pembekal/MNC atas permintaan pasukan kajian (data-src/dikecualikan.json).
const keluar = new Set(JSON.parse(fs.readFileSync(new URL('data-src/dikecualikan.json', root), 'utf8')).padanan.map((x) => x.id));
d.pembekal = d.pembekal.filter((x) => !keluar.has(x.id));
d.mnc = d.mnc.filter((x) => !keluar.has(x.id));

// Semakan keselamatan: tiada emel / nombor telefon dalam data awam.
const s = JSON.stringify(d);
if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(s) || /(\+?6?01\d[-\s]?\d{3,4}[-\s]?\d{4})/.test(s)) {
  throw new Error('padanan.json mengandungi emel atau nombor telefon. Buang sebelum bina.');
}

// Dalam sistem gabungan, kepala gelap prototaip diganti dengan jalur terang (navigasi utama di atas).
const css = `header{background:#fff;color:var(--ink);border-bottom:1px solid var(--line)}
header .badge{background:var(--brand2);color:var(--brand)}`;
const html = t
  .replace('</style>', css + '\n</style>')
  .replace('/*DATA*/null', s.replace(/<\//g, '<\\/'));
fs.writeFileSync(new URL('public/padanan-app.html', root), html);
console.log('OK public/padanan-app.html', Math.round(html.length / 1024), 'KB');
