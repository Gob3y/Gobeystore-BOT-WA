# GOBEYSTORE — Website Bot WhatsApp

Website dokumentasi dan simulasi chat untuk Bot WhatsApp **GOBEYSTORE** (`+62 851-9555-9642`).

## Struktur File

```
.
├── index.html     # Halaman utama & simulator chat
├── styles.css     # Stylesheet monokrom gelap (responsif mobile & desktop)
├── app.js         # Direktori perintah & logika simulasi
├── favicon.svg    # Ikon tab browser SVG
├── vercel.json    # Konfigurasi deploy statis Vercel
├── server.js      # Server HTTP statis untuk VM (app.boxd.sh / VPS)
└── package.json   # Script start untuk VM
```

## Deploy ke Vercel

1. Upload seluruh isi folder ini ke repository GitHub.
2. Buka [vercel.com](https://vercel.com), pilih **Add New > Project**, lalu import repository.
3. Klik **Deploy** (`vercel.json` sudah mengatur mode statis otomatis tanpa build step).
4. Untuk memasang domain pribadi, buka **Settings > Domains**, tambahkan domainmu, lalu arahkan DNS:
   - Root domain (`@`): **A Record** `76.76.21.21`
   - Subdomain (`www` / `bot`): **CNAME** `cname.vercel-dns.com`

## Menjalankan di app.boxd.sh / VPS

```bash
git clone https://github.com/<username>/<repo>.git
cd <repo>
npm start
```

Arahkan public port ke `3000` (atau ubah melalui environment variable `PORT`).
