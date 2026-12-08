// Salin worker MapLibre ke public/ (pembundel tidak dapat menyelesaikan URL worker secara automatik)
import fs from 'node:fs';
fs.copyFileSync(new URL('../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url), new URL('../public/maplibre-gl-worker.mjs', import.meta.url));
