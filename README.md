# FEB UGM Modern Unified Design System (GitHub Pages Preview)

Purwarupa statis **Multi-Prodi FEB UGM** dengan palet resmi **FEB UGM Signature Orange (`#EA5B0C`)**, **Deep Burnt Orange (`#B84208`)**, dan **Executive Charcoal (`#181C22`)**.

## Struktur Berkas
```text
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── styles.css
    └── js/
        ├── data.js
        └── app.js
```

## Cara Deploy ke GitHub Pages (2 Menit)
1. Ekstrak seluruh isi file ZIP ini sehingga `index.html` berada di folder utama (*root*).
2. Buat repositori **Public** baru di [github.com/new](https://github.com/new) (misalnya `feb-ugm`).
3. Unggah `index.html`, `README.md`, dan folder `assets/` ke cabang `main` (via *Add file -> Upload files*, GitHub Desktop, atau Antigravity).
4. Buka **Settings -> Pages** di repositori tersebut:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` dan folder `/ (root)`
   - Klik **Save**.
5. Tunggu 1–2 menit, lalu buka tautan `https://gunggu.github.io/feb-ugm/`.

## Fitur Interaktif untuk Pengujian
- **Multi-Prodi Profile Switcher:** Beralih instan antara *Portal Induk FEB UGM*, *S1 & IUP*, *PPAk*, *MBA/MM*, *MAKSI*, *MEP*, dan *MD (MSc & S3)*.
- **FEB Light / Exec Dark Toggle:** Uji tampilan header putih khas `feb.ugm.ac.id` atau mode gelap eksekutif.
- **WP Map Toggle:** Menampilkan pemetaan modul blok Gutenberg / shortcode untuk implementasi plugin WordPress.
- **Komparator Lintas Jenjang & Modal Kurikulum/UKT:** Bandingkan hingga 3 program berdampingan.
