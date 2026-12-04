# GOBEYSTORE Bot — Website Dokumentasi

Website dokumentasi dan simulasi chat untuk Bot WhatsApp **GOBEYSTORE** (`+62 851-9555-9642`).

## Struktur File

```
.
├── index.html     # Halaman utama dokumentasi & simulator
├── styles.css     # Stylesheet tema hitam monokrom
├── app.js         # Data perintah, filter kategori, dan simulasi chat
├── server.js      # Server HTTP statis ringan (tanpa dependensi eksternal)
└── package.json   # Konfigurasi start script
```

## Menjalankan di app.boxd.sh

1. Upload seluruh isi folder ini ke repository GitHub.
2. Buka VM di `app.boxd.sh`, lalu clone repository:
   ```bash
   git clone https://github.com/<username>/<repo>.git
   cd <repo>
   npm start
   ```
3. Arahkan proxy port `boxd.sh` ke port `3000` (atau ubah lewat environment variable `PORT`).

## Menjalankan via GitHub Pages (Alternatif Statis)

Buka **Settings > Pages**, pilih branch `main` dan folder `/ (root)`. File `index.html`, `styles.css`, dan `app.js` langsung berjalan tanpa build step.
