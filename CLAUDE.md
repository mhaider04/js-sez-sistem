# CLAUDE.md — Portal Rantaian Johor (JS-SEZ)

Konteks untuk Claude Code. Dipindahkan daripada chat claude.ai (Project "JS SEZ"), 14 Disember 2026. Pemilik: Dr. Mohamad Haider Abu Yazid (UTM).

## 1. Kajian

**"Kajian Pembangunan Model Penyertaan Pemain Industri Tempatan Dalam Negara Bagi Rantaian Bekalan Zon Ekonomi Khas Johor-Singapura (JS-SEZ)"**: UTM untuk Bahagian Perancang Ekonomi Negeri Johor (BPENJ).

Tiga objektif:
1. Mengenal pasti pemain industri tempatan dalam rantaian bekalan JS-SEZ → **paparan peta (Objektif 1)**.
2. Menganalisis isu dan cabaran penyertaan.
3. Membangunkan model penyertaan → **platform padanan MNC–PKS** ialah sebahagian daripada model ini.

## 2. Apa yang nak dibina

**Satu portal di Vercel** yang menggabungkan:
- **Dashboard peta Objektif 1** (awam, tanpa log masuk)
- **Platform padanan MNC–PKS** (log masuk): MNC buat posting keperluan, PKS isi pensijilan dan keupayaan, sistem tunjuk padanan potensi

Portal ini menggantikan dua aplikasi Google AI Studio:

| Aplikasi AI Studio | Peranan dalam binaan baru |
|---|---|
| **Johor Connect** (projek `4e7f3af7-5f94-43f8-9c8b-d02904fc4222`) | **Rujukan reka bentuk** (rupa, susun atur, warna, navigasi). Data di dalamnya semua rekaan, jangan guna. |
| **Platform Padanan Pembekal JS-SEZ** (projek `4b367184-4b03-49b1-b1ae-72b1a8b467a7`, live di rantaianjohor.com) | **Rujukan logik dan data**: model data Firestore, enjin padanan berasaskan peraturan, peranan, `firestore.rules`, data benih. |

Kod kedua-dua aplikasi dimuat turun dari AI Studio ke `reference/johor-connect/` dan `reference/platform-padanan/` dalam repo ini. Baca kedua-duanya sebelum mula. Fail sumber platform juga ada di `KE - SEZ/Data/Platform_Padanan_AI_Studio/` (prompt binaan, `seed_platform_padanan.json`, `build_platform_seed.py`).

## 3. Stack dan backend

- **Frontend + fungsi pelayan:** Next.js (App Router) + Tailwind + MapLibre GL, di-deploy ke **Vercel**.
- **Pangkalan data dan log masuk: kekalkan Firebase sedia ada.** Jangan pindah data.
  - Projek Firebase/GCP: `gen-lang-client-0015537784`
  - Firestore (pangkalan khusus app ini; semak nama pangkalan dalam kod rujukan platform padanan)
  - Firebase Auth dengan Google Sign-In
  - `firestore.rules` sedia ada sudah disemak (lalai tolak; tiada naik taraf peranan sendiri; PKS tak boleh ubah status pengesahan/rubrik). Guna semula dan kekalkan prinsip ini.
- **Fungsi pelayan Vercel** (Route Handlers) untuk kerja yang tak patut berlaku di pelayar: pengiraan padanan, kelulusan pengguna, pengesahan sijil. Guna Firebase Admin SDK.
- **Rahsia:** konfigurasi Firebase awam dalam `NEXT_PUBLIC_FIREBASE_*`; kunci akaun servis Admin SDK HANYA dalam Environment Variables Vercel. Jangan komit kunci ke repo.
- Tambah domain `*.vercel.app` projek ini ke **Firebase Auth → Authorized domains** semasa ujian. `rantaianjohor.com` sudah ada dalam senarai.
- Fail statik (sijil PKS yang dimuat naik): Firebase Storage, atau Vercel Blob jika lebih mudah. Tanya dulu.

## 4. Struktur portal (ikut reka bentuk Johor Connect)

Tiga paparan peranan. Bahasa: Bahasa Melayu baku Malaysia (platform padanan sedia ada guna BM). Tanya Dr. Haider sama ada perlu dwibahasa BM/EN untuk pengguna MNC.

### 4.1 Laman utama (awam)
- KPI daripada **data sebenar**: syarikat dikenal pasti (5,359), bilangan sektor JS-SEZ (11), MNC dan PKS berdaftar dalam platform (kiraan langsung dari Firestore), posting aktif (kiraan langsung).
- Kad "jurang ekosistem" daripada posting MNC sebenar yang masih dibuka. Jika tiada posting, sembunyikan bahagian ini.
- Direktori ikut kluster/kumpulan industri, dengan kiraan sebenar dari Master List.

### 4.2 Paparan BPENJ = dashboard peta Objektif 1 (awam)
- **Peta Malaysia** ikut negeri, warna ikut bilangan syarikat, legenda L1–L5.
- **Klik Johor → zoom** ke 10 daerah (Johor Bahru, Kulai, Pontian, Kota Tinggi, Kluang, Batu Pahat, Muar, Tangkak, Segamat, Mersing) dan poligon zon JS-SEZ.
- **Klik daerah/zon → panel sisi**: pecahan 11 sektor + direktori (cari; tapis sektor, kumpulan industri, ISO, eksport; 50 rekod setiap halaman).
- KPI: jumlah syarikat, % di Johor, hinterland (L3+L4+L5), bilangan sektor.
- Taburan sektor dan pemerhatian dikira daripada data, dilabel **INFERENS**.
- Penafian dan nota liputan dipaparkan (lihat bahagian 7).

### 4.3 Paparan MNC (log masuk)
- **Buat posting keperluan:**
  - Produk/perkhidmatan diperlukan, kumpulan industri, sektor JS-SEZ
  - Pensijilan **wajib** (contoh ISO 9001, ISO 14001, ISO 13485, IATF 16949, Halal)
  - Keperluan **diutamakan**: proses, kapasiti, pengalaman MNC, lokasi (L1/L2), eksport
  - Kuantiti/skala, lokasi penghantaran, tarikh tutup, status (Dibuka / Ditutup)
- **Senarai calon PKS** bagi setiap posting, disusun ikut skor, dengan penerangan sebab (contoh "✓ ISO 9001, ✓ CNC machining, ✗ kapasiti belum dinyatakan").
- Saluran minat ke PKS (guna semula aliran "minat → kontrak direkodkan" sedia ada).

### 4.4 Paparan PKS (log masuk)
- **Profil:** pensijilan (muat naik sijil + tarikh luput), keupayaan (proses, produk, kapasiti, mesin, tenaga kerja), pengalaman membekal, eksport.
- **Posting MNC yang sepadan**, termasuk yang "hampir sepadan" berserta apa yang kurang.
- Mohon/nyatakan minat pada posting.

### 4.5 Pentadbir (UTM)
- Lulus pengguna baharu dan tetapkan peranan/syarikat (aliran "menunggu kelulusan" sedia ada). Pentadbir teras: mohamadhaider@utm.my, mhaider04@gmail.com.
- **Sahkan sijil PKS.** Hanya sijil yang disahkan dikira sebagai keperluan wajib dalam padanan.

## 5. Enjin padanan

Guna semula enjin berasaskan peraturan daripada platform padanan sedia ada (tiada AI), dan tambah posting:
1. **Tapisan wajib:** PKS tanpa sijil wajib yang **disahkan** tidak masuk senarai calon. Mereka masih nampak posting itu sebagai "hampir sepadan" berserta jurangnya.
2. **Skor keperluan diutamakan:** telus, setiap mata ada sebab.
3. Medan yang tiada data dipaparkan "belum digunakan dalam skor", bukan dikira sifar.
4. Label: **"padanan potensi"** / "calon pembekal". Jangan guna "layak", "pembekal disahkan" atau apa-apa yang membayangkan hubungan bekalan sebenar. Keputusan memilih pembekal kekal pada MNC.

## 6. Keputusan reka bentuk (dari Dr. Haider, 14 Dis 2026)

1. **Semua data rekaan dalam Johor Connect diganti dengan data sebenar**: RM 4.85B, 1,248 PKS, 342 match requests, peratus sektor, "Johor Tech Summit 2026", nama syarikat contoh (Iskandar Mfg. Corp, ERA 3 Architects dll.), "Target ROI". Jika tiada data sebenar, buang bahagian itu. Jangan isi dengan anggaran.
2. **"Decision Support" dan "Create Policy Draft": tidak dibina.**
3. **Jangan guna label "Licensed BPEN Agency View", "Authority: BPEN", "Official State Monitoring System" atau "Powered by JSIC Digital Unit"** sehingga BPENJ bersetuju. Guna nama neutral, contoh "Paparan BPENJ" dan "Dibangunkan oleh UTM".
4. **Buang label "SEZ Verified" dan "Tier 1 Certification".** Status pengesahan hanya dipaparkan bagi sijil yang disahkan pentadbir.
5. Butang/bahagian yang tiada fungsi sebenar (Incentives Guide, Knowledge Base, Johor SEZ Playbook, Upcoming Event): buang, atau isi hanya dengan kandungan daripada sumber rasmi yang disahkan Dr. Haider.

## 7. Data Objektif 1 (Master List)

> **Kemas kini 31 Dis 2026 (Dr. Haider), mengatasi angka di bawah:** Pahang (L5) dibuang. Skop = 5,302 syarikat dalam lima negeri (Johor 2,351 · Selangor 1,733 · Melaka 529 · Negeri Sembilan 500 · KL 189), sama dengan Bab 3 draf laporan akhir. Sumber: `Master_List_Pemain_Industri_JS-SEZ_Disatukan.xlsx` (15 Dis 2026).

**Sumber:** `Data Kajian/Master_List_Pemain_Industri_JS-SEZ_Disatukan_v3_Pahang_3Dis2026.xlsx` (dalam `My Drive/4. Penyelidikan dan Projek/1.0 RESEARCH WORK/KE - SEZ/`). Salin ke `data/raw/`. Tukar ke JSON melalui **skrip** dalam repo. Jangan sunting data secara manual; jangan ubah fail xlsx asal.

- Sheet **Master**: 5,500 baris, 54 lajur. Tapis `Negara == "Malaysia"` → 5,375; tolak "Malaysia (negeri tidak dinyatakan)" (14) dan Pulau Pinang (2) → **5,359 syarikat dalam skop**.
- Ikut negeri: Johor 2,342 · Selangor 1,695 · Melaka 529 · Negeri Sembilan 500 · KL 179 · Pahang 114.
- Sheet lain: Baca Dahulu (baca dahulu), Ringkasan, Semakan Manual (76 pasangan), Log Gabungan, Agensi & Persatuan (bukan syarikat; jangan masuk peta), Pemetaan.

**Lajur utama:** `ID Master`, `Nama Syarikat`, `Negara`, `Negeri`, `Bandar / Daerah`, `Zon JS-SEZ (Johor)`, `Lingkaran`, `Poskod`, `Sektor JS-SEZ`, `Kumpulan Industri`, `Saiz`, `ISO 9001`, `ISO 14001`, `ISO 13485`, `IATF 16949`, `Halal / Pensijilan Makanan`, `Kesediaan Eksport`, `Bil. Sumber`, `Kelengkapan Data`, `Pautan Sumber`.

**Privasi:** telefon, emel dan alamat JANGAN dipaparkan secara awam. Paparan awam: nama, bandar/zon, sektor, kumpulan industri, pensijilan, eksport.

**Lingkaran:** L1 = Johor dalam zon utama · L2 = Johor luar zon utama · L3 = Melaka & Negeri Sembilan · L4 = Selangor + KL · L5 = Pahang.

**Zon L1 (lajur `Zon JS-SEZ (Johor)`):** Johor Bahru (pusat bandar dan Waterfront) 541 · Pasir Gudang–Tanjung Langsat–Kong Kong 438 · Senai–Skudai 265 · Iskandar Puteri–Tanjung Pelepas–Forest City 127 · Kulai–Sedenak 89 · Pengerang 6 · Desaru–Penawar 2.
**L2:** "Luar zon utama: <daerah>" — Muar 340, Batu Pahat 215, Kluang 92, Pontian 64, Tangkak/Ledang 52, Segamat 30, Kota Tinggi 24, Mersing 5.

`Bandar / Daerah` tidak seragam ("Johor Bahru", "JOHOR BAHRU", "Masai, Johor Bahru", "Nusajaya"). Buat jadual pemetaan bandar → daerah dalam skrip; simpan dalam repo untuk semakan.

**11 sektor JS-SEZ:** Pembuatan, Logistik, Tenaga, Ekonomi Digital, Ekonomi Hijau, Jaminan Makanan, Pelancongan, Kesihatan, Pendidikan, Perkhidmatan Perniagaan, Perkhidmatan Kewangan.

### Peraturan peta
- **Tiada pin bagi setiap syarikat.** Tiada koordinat tepat. Guna bulatan berkadar atau warna ikut negeri/daerah/zon.
- Sempadan negeri/daerah: geoBoundaries MYS ADM1/ADM2 atau GADM; nyatakan sumber.
- **Zon JS-SEZ: tiada GeoJSON rasmi awam.** Lukis poligon anggaran bagi tujuh zon L1 di atas berdasarkan peta rasmi JS-SEZ/IRDA; label **"sempadan anggaran"**. Jika Dr. Haider bekalkan peta rasmi, guna itu.

### Isu data tertangguh (tanya sebelum ubah)
1. 52 rekod Johor "zon belum ditentukan" (cadangan: Simpang Renggam → L2 Kluang; Kempas, Taman Iskandar → L1 JB; 37 hanya "Johor"; 6 kosong).
2. 3 rekod MATRADE berlabel Johor dengan poskod luar Johor (31300, 43300, 75200).
3. 76 pasangan duplikasi belum dimuktamadkan.
4. Rekod Pontian (64) dan Kota Tinggi (24) mungkin sebahagiannya L1.
5. Skop Selangor/KL/Pahang sebagai hinterland belum disahkan ketua projek.

### Penafian wajib (paparan peta)
- Senarai calon daripada direktori awam (MIDA, MATRADE, MPMA dll.), bukan senarai pembekal MNC yang disahkan.
- Liputan sumber tidak sekata: 64.9% Pembuatan kerana sumber utama direktori pengilang; Kewangan, Ekonomi Digital, Tenaga masih nipis; Pahang hanya MIDA + MPMA.
- Selangor, KL dan Pahang bukan geografi JS-SEZ; dimasukkan sebagai hinterland bekalan dalam negara.
- Sempadan zon JS-SEZ ialah anggaran.

## 8. Domain dan pertukaran DNS

- `rantaianjohor.com` didaftar di **Google Cloud Domains**; DNS di **Cloud DNS**, zon `rantaianjohor-com`, projek `gen-lang-client-0015537784`.
- Rekod semasa (menghala ke AI Studio):
  - A: `216.239.32.21`, `216.239.34.21`, `216.239.36.21`, `216.239.38.21`
  - AAAA: `2001:4860:4802:32::15`, `…:34::15`, `…:36::15`, `…:38::15`
  - Tiada MX (tiada emel pada domain ini).
- **Langkah (hanya selepas portal diuji di `*.vercel.app` DAN Dr. Haider meluluskan):**
  1. Vercel → projek → Settings → Domains → tambah `rantaianjohor.com` dan `www.rantaianjohor.com`.
  2. Cloud DNS: padam rekod A dan AAAA di atas; tambah rekod yang Vercel paparkan (A untuk domain utama, CNAME untuk `www`).
  3. Sahkan SSL aktif dan log masuk Google berfungsi.
  4. **Rollback:** jika gagal, masukkan semula rekod A/AAAA di atas.
- Laman live rantaianjohor.com mesti kekal berfungsi sehingga langkah ini.

## 9. Fasa kerja

1. Baca kod rujukan (`reference/`) dan Master List. Cadangkan pelan binaan dan model data. **Tunggu persetujuan sebelum menulis kod.**
2. Projek Next.js + sambungan Firebase + log masuk + peranan.
3. Paparan BPENJ / peta Objektif 1 (paling segera, untuk pembentangan).
4. Profil PKS, posting MNC, enjin padanan, pengesahan sijil oleh pentadbir.
5. Laman utama dengan data sebenar.
6. Deploy ke `*.vercel.app` → ujian (projektor 1920×1080 dan telefon) → pertukaran DNS.

## 10. Peraturan kerja

- Bezakan **FAKTA / INFERENS / CADANGAN / ANDAIAN** dalam paparan dapatan. Data tiada → "Data tidak tersedia". Jangan anggar.
- Portal memberi maklumat dan padanan potensi untuk semakan manusia; ia tidak membuat keputusan dasar atau kelayakan pembekal.
- Nama syarikat sebenar dalam platform padanan: Dr. Haider menyatakan kebenaran syarikat telah diperoleh. Medan `persetujuan` dalam data benih mungkin perlu dikemas kini.
- Laporan untuk BPENJ fokus kepada dapatan, bukan proses pembersihan data.
- Tanya sebelum: ubah data, keputusan skop, ubah `firestore.rules`, padam data Firestore, sentuh DNS.
- Semua angka dikira daripada data, bukan ditulis tetap.
- Komit skrip penukaran data bersama data JSON.
