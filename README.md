# Sistem Rantaian Bekalan JS-SEZ

Satu aplikasi web dengan dua bahagian (navigasi di atas):
- **Dashboard** (`/`): Peta Pemain Industri Tempatan (Objektif 1, Lapisan 1).
- **Padanan PKS–MNC** (`/padanan/`): prototaip Fasa 1 platform padanan (pentadbir BPENJ).
  Dibina daripada `templates/padanan.html` + `data-src/padanan.json` oleh `scripts/build_padanan.mjs`
  (dijalankan automatik sebelum `npm run build`). Data padanan tidak mengandungi nama, emel atau telefon
  responden; skrip binaan menolak data jika terdapat emel atau nombor telefon.
  Jana semula data padanan daripada xlsx soal selidik: `python3 scripts/build_padanan_data.py <Data_Bersih.xlsx> data-src/padanan.json`.

## Dashboard Peta Pemain Industri Tempatan JS-SEZ

Next.js (eksport statik) + MapLibre GL + Tailwind. Data JSON statik dalam `public/data/`.

## Jana semula data
Fail asal xlsx tidak diubah. Skrip membacanya dari folder `Data Kajian` (satu aras di atas folder ini).

```
pip install pandas openpyxl
npm install
npm run data        # xlsx -> public/data/syarikat.json, meta.json ; sempadan + zon -> *.geojson
```

- `scripts/build_data.py` – tukar helaian **Master** kepada JSON. Skop: Negara = Malaysia, tidak termasuk
  "Malaysia (negeri tidak dinyatakan)" dan Pulau Pinang. Daerah Johor diterbitkan daripada zon/bandar/poskod
  (lihat fungsi `daerah_johor`). Medan telefon/emel TIDAK dibawa ke dashboard awam.
- `scripts/build_geo.mjs` – sempadan negeri dan daerah daripada DOSM (`data-src/state.geojson`, `district.geojson`,
  sumber github.com/dosm-malaysia/data-open, CC BY 4.0) dan poligon zon anggaran (`data-src/zon_anggaran.json`).

## Satu fail HTML (paling mudah untuk pembentangan)
`Dashboard_JS-SEZ.html` boleh dibuka terus dengan dwi-klik (Chrome/Edge), tanpa Internet atau pelayan.
Jana semula selepas data berubah: `npm run data && npm run html`.

## Zon JS-SEZ (sempadan anggaran)
`data-src/zon_anggaran.json` mengandungi koordinat kasar bagi 7 kumpulan zon dalam Master List, dipadankan dengan
9 zon utama yang dinamakan MIDA (Jan 2025). Ini BUKAN sempadan rasmi. Sunting koordinat di situ selepas disemak
dengan peta rasmi IRDA, kemudian jalankan `node scripts/build_geo.mjs`.

## Jalankan / bina
```
npm run dev         # http://localhost:3000
npm run build       # hasil statik dalam out/
npx serve out       # pratonton hasil binaan
```
Deploy: Vercel (framework Next.js), repo GitHub `mhaider04/js-sez-sistem`; setiap push ke `main` deploy automatik. Domain belum diputuskan.

## Kata laluan (halaman log masuk)
Semua halaman dan fail data dilindungi oleh `src/proxy.ts`. Pengguna masuk melalui `/masuk/`.
Kata laluan TIDAK disimpan dalam kod: tetapkan pemboleh ubah persekitaran `KATA_LALUAN` di Vercel
(Project → Settings → Environment Variables). Tukar nilai itu dan redeploy untuk menukar kata laluan;
semua sesi lama terbatal secara automatik. Untuk ujian tempatan: `KATA_LALUAN=... npm run dev`.

## Profil PKS & MNC (demo)
- `/profil/`: setiap PKS dan MNC ada profil sendiri yang boleh dikemas kini. PKS menyenaraikan sijil (dengan salinan fail pilihan); MNC menyenaraikan keperluan umum dan membuka tender (produk/barangan, kuantiti, sijil wajib, tarikh tutup).
- `/tender/`: semua tender MNC, dengan calon PKS yang memenuhi sijil wajib (padanan potensi, bukan kelayakan).
- Data: Neon Postgres (env `DATABASE_URL`), jadual `demo_profil`, `demo_sijil`, `demo_tender` (dicipta automatik). Fail sijil: Vercel Blob peribadi (env `BLOB_READ_WRITE_TOKEN`), dihidangkan melalui `/api/fail-sijil/<id>`.
- Ujian tempatan tanpa Neon/Blob: `DB_PGLITE=<folder> STORAN_LOKAL=<folder> KATA_LALUAN=... npm run dev`.
