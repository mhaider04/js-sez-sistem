// Bina SATU fail HTML berdiri sendiri (dibuka terus dengan dwi-klik, tanpa pelayan / Internet).
// Guna: node scripts/build_html.mjs   -> Dashboard_JS-SEZ.html
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import * as esbuild from 'esbuild';

const root = new URL('../', import.meta.url).pathname;
const rd = (p) => fs.readFileSync(root + p, 'utf8');

const js = await esbuild.build({
  entryPoints: [root + 'standalone/entry.tsx'], bundle: true, minify: true, write: false, format: 'iife',
  jsx: 'automatic', target: 'es2020', define: { 'process.env.NODE_ENV': '"production"' },
  alias: { 'maplibre-gl': root + 'standalone/shim-maplibre.js', 'next/dynamic': root + 'standalone/shim-dynamic.js', '@': root + 'src' },
  loader: { '.css': 'empty' },
});
execSync(`npx @tailwindcss/cli -i standalone/style.css -o standalone/.out.css --minify`, { cwd: root, stdio: 'inherit' });

const data = {};
for (const f of fs.readdirSync(root + 'public/data')) data[f] = JSON.parse(rd('public/data/' + f));
const esc = (s) => s.replace(/<\/script/gi, '<\\/script');

const html = `<!DOCTYPE html>
<html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(rd('src/app/icon.svg').trim())}">
<title>Peta Pemain Industri Tempatan JS-SEZ</title>
<meta name="claude:search" content="Dashboard peta interaktif pemain industri tempatan bagi rantaian bekalan Zon Ekonomi Khas Johor-Singapura. Pengguna klik negeri, daerah atau zon untuk melihat pecahan sektor dan direktori calon pembekal. Peta choropleth, kad KPI dan carta bar bertindan dalam tema cerah. Juga dikenali sebagai peta rantaian bekalan atau direktori pembekal.">
<style>${rd('standalone/maplibre-gl.css')}</style>
<style>${rd('standalone/.out.css')}</style>
</head><body class="font-sans antialiased"><div id="root"></div>
<script>${esc(rd('standalone/maplibre-gl.js'))}</script>
<script>window.__DATA__=${esc(JSON.stringify(data))};</script>
<script>${esc(js.outputFiles[0].text)}</script>
</body></html>`;
fs.writeFileSync(root + 'Dashboard_JS-SEZ.html', html);
fs.rmSync(root + 'standalone/.out.css');
console.log('Dashboard_JS-SEZ.html', (html.length / 1024 / 1024).toFixed(2) + ' MB');
