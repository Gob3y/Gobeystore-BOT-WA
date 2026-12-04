function toggleMobileNav() { const el = document.getElementById('mobileNav'); if (el) el.classList.toggle('open'); }

const CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'utama', label: 'Menu Utama' },
  { id: 'am', label: 'Katalog AM' },
  { id: 'ai', label: 'AI & Coding' },
  { id: 'stiker', label: 'Stiker & Maker' },
  { id: 'download', label: 'Downloader' },
  { id: 'tools', label: 'Tools & Foto' },
  { id: 'stalk', label: 'Stalking' },
  { id: 'search', label: 'Search & Islami' },
  { id: 'group', label: 'Jaga Grup' }
];

const COMMANDS = [
  // Menu Utama (Prioritas)
  { cmd: '.menu', cat: 'utama', desc: 'Tampilkan daftar menu utama bot.', ex: '.menu' },
  { cmd: '.katalog', cat: 'utama', desc: 'Buka katalog ringkas AM Premium 1 Tahun.', ex: '.katalog' },
  { cmd: '.aimenu', cat: 'utama', desc: 'Buka sub-menu AI, VN, stiker, dan maker.', ex: '.aimenu' },
  { cmd: '.tools', cat: 'utama', desc: 'Buka sub-menu tools, edit foto, stalking, dan Islami.', ex: '.tools' },
  { cmd: '.download', cat: 'utama', desc: 'Buka sub-menu downloader media dan preset AM.', ex: '.download' },
  { cmd: '.group', cat: 'utama', desc: 'Buka sub-menu jaga grup dan admin grup.', ex: '.group' },

  // Katalog AM Premium
  { cmd: '.am', cat: 'am', desc: 'Pilih paket AM Premium (amauto & ammanual).', ex: '.am' },
  { cmd: '.qr amauto', cat: 'am', desc: 'Order AM Email Generator (Rp 500) via QRIS.', ex: '.qr amauto' },
  { cmd: '.qr ammanual', cat: 'am', desc: 'Order AM Email Pribadi (Rp 1.000) via QRIS.', ex: '.qr ammanual' },
  { cmd: '.tp amauto', cat: 'am', desc: 'Order AM Premium memakai saldo bot.', ex: '.tp amauto' },
  { cmd: '.amlink', cat: 'am', desc: 'Minta link login aktivasi AM Premium.', ex: '.amlink' },
  { cmd: '.amaktif', cat: 'am', desc: 'Verifikasi link untuk aktifkan AM Premium.', ex: '.amaktif' },
  { cmd: '.amsolusi', cat: 'am', desc: 'Panduan cepat bila link AM error 404.', ex: '.amsolusi' },

  // AI & Coding
  { cmd: '.ai', cat: 'ai', desc: 'Tanya AI bahasa Indonesia langsung ke inti.', ex: '.ai cara buat sound sticker' },
  { cmd: '.vn', cat: 'ai', desc: 'Tanya AI dan balas pakai Voice Note.', ex: '.vn halo selamat datang di gobeystore' },
  { cmd: '.transkrip', cat: 'ai', desc: 'Ubah pesan suara (VN) menjadi teks.', ex: '.transkrip' },
  { cmd: '.ingatkan', cat: 'ai', desc: 'Setel pengingat jadwal otomatis.', ex: '.ingatkan 15 menit cek tugas' },
  { cmd: '.deep', cat: 'ai', desc: 'Mode analisis mendalam dan terstruktur.', ex: '.deep bandingkan SSD NVMe vs SATA' },
  { cmd: '.uncen', cat: 'ai', desc: 'Mode AI bebas untuk ide kreatif.', ex: '.uncen ide cerita thriller pendek' },
  { cmd: '.vision', cat: 'ai', desc: 'Baca dan jelaskan isi gambar.', ex: '.vision jelaskan isi foto ini' },
  { cmd: '.ocr', cat: 'ai', desc: 'Ekstrak teks dari foto atau dokumen.', ex: '.ocr' },
  { cmd: '.web', cat: 'ai', desc: 'Cari informasi terbaru atau rangkum URL.', ex: '.web jadwal rilis android terbaru' },
  { cmd: '.cai', cat: 'ai', desc: 'Ngobrol roleplay dengan karakter.', ex: '.cai detektif|bantu pecahkan teka-teki' },
  { cmd: '.persona', cat: 'ai', desc: 'Ubah gaya bicara AI (ramah/formal/santai).', ex: '.persona santai' },
  { cmd: '.memori', cat: 'ai', desc: 'Cek atau hapus memori sesi AI.', ex: '.memori' },
  { cmd: '.stopai', cat: 'ai', desc: 'Reset konteks percakapan AI.', ex: '.stopai' },
  { cmd: '.coding', cat: 'ai', desc: 'Tulis, jelaskan, atau debug kode.', ex: '.coding fungsi format rupiah JS' },
  { cmd: '.buatfile', cat: 'ai', desc: 'Generate file kode siap unduh.', ex: '.buatfile hitung.js kalkulator sederhana' },
  { cmd: '.fixcode', cat: 'ai', desc: 'Perbaiki error pada kode.', ex: '.fixcode' },
  { cmd: '.run', cat: 'ai', desc: 'Jalankan kode JavaScript di sandbox.', ex: '.run console.log(25 * 4)' },
  { cmd: '.carbon', cat: 'ai', desc: 'Ubah potongan kode jadi gambar editor.', ex: '.carbon const total = 1000;' },

  // Stiker & Maker
  { cmd: '.s', cat: 'stiker', desc: 'Ubah foto/video menjadi stiker WA.', ex: '.s' },
  { cmd: '.sa', cat: 'stiker', desc: 'Sound Sticker (kotak 1:1, default 15s).', ex: '.sa' },
  { cmd: '.sa asli', cat: 'stiker', desc: 'Sound Sticker rasio asli tanpa terpotong.', ex: '.sa asli' },
  { cmd: '.siapsound', cat: 'stiker', desc: 'Video 5 detik siap Sound Sticker bawaan WA.', ex: '.siapsound' },
  { cmd: '.brat', cat: 'stiker', desc: 'Buat stiker teks gaya brat.', ex: '.brat santai aja' },
  { cmd: '.bratvid', cat: 'stiker', desc: 'Buat stiker teks brat animasi.', ex: '.bratvid lagi sibuk' },
  { cmd: '.qc', cat: 'stiker', desc: 'Buat stiker balon kutipan chat.', ex: '.qc besok libur' },
  { cmd: '.attp', cat: 'stiker', desc: 'Buat stiker teks animasi warna-warni.', ex: '.attp GOBEYSTORE' },
  { cmd: '.img', cat: 'stiker', desc: 'Generate atau edit gambar pakai AI.', ex: '.img kucing pakai kacamata hitam' },
  { cmd: '.buatlogo', cat: 'stiker', desc: 'Buat konsep logo minimalis otomatis.', ex: '.buatlogo Kopi Senja' },
  { cmd: '.stikerai', cat: 'stiker', desc: 'Generate gambar AI langsung jadi stiker.', ex: '.stikerai panda minum es teh' },
  { cmd: '.jadianime', cat: 'stiker', desc: 'Ubah foto menjadi gaya anime.', ex: '.jadianime' },
  { cmd: '.jadighibli', cat: 'stiker', desc: 'Ubah foto ke gaya Studio Ghibli.', ex: '.jadighibli' },
  { cmd: '.jadicyberpunk', cat: 'stiker', desc: 'Efek futuristik cyberpunk pada foto.', ex: '.jadicyberpunk' },
  { cmd: '.tofigure', cat: 'stiker', desc: 'Ubah foto menjadi gaya action figure 3D.', ex: '.tofigure' },
  { cmd: '.ephoto', cat: 'stiker', desc: 'Efek teks grafis (blueneon, ytgold, dll).', ex: '.ephoto blueneon GOBEY' },
  { cmd: '.fakeml', cat: 'stiker', desc: 'Kartu profil Fake MLBB (avatar + rank + border).', ex: '.fakeml GOBEY | Mythical Immortal | glorious' },

  // Downloader & Preset
  { cmd: '.dl', cat: 'download', desc: 'Auto downloader universal semua tautan.', ex: '.dl https://vt.tiktok.com/ZSYdemo/' },
  { cmd: '.preset', cat: 'download', desc: 'Ambil link Preset AM 5MB & XML dari TikTok.', ex: '.preset https://vt.tiktok.com/ZSYpreset/' },
  { cmd: '.tt', cat: 'download', desc: 'Unduh video TikTok tanpa watermark.', ex: '.tt https://vt.tiktok.com/ZSYdemo/' },
  { cmd: '.ttslide', cat: 'download', desc: 'Unduh semua foto slide TikTok.', ex: '.ttslide https://vt.tiktok.com/ZSYslide/' },
  { cmd: '.ttmp3', cat: 'download', desc: 'Unduh audio MP3 dari video TikTok.', ex: '.ttmp3 https://vt.tiktok.com/ZSYdemo/' },
  { cmd: '.ig', cat: 'download', desc: 'Unduh Reels, video, dan foto Instagram.', ex: '.ig https://instagram.com/reel/demo/' },
  { cmd: '.yt', cat: 'download', desc: 'Unduh video YouTube MP4.', ex: '.yt https://youtu.be/dQw4w9WgXcQ' },
  { cmd: '.ytmp3', cat: 'download', desc: 'Unduh audio YouTube MP3.', ex: '.ytmp3 https://youtu.be/dQw4w9WgXcQ' },
  { cmd: '.fb', cat: 'download', desc: 'Unduh video Facebook HD.', ex: '.fb https://fb.watch/demo/' },
  { cmd: '.tw', cat: 'download', desc: 'Unduh media X / Twitter.', ex: '.tw https://x.com/demo/status/123' },
  { cmd: '.th', cat: 'download', desc: 'Unduh media Threads.', ex: '.th https://threads.net/@demo/post/123' },
  { cmd: '.cc', cat: 'download', desc: 'Unduh template CapCut tanpa watermark.', ex: '.cc https://capcut.com/t/demo/' },
  { cmd: '.pin', cat: 'download', desc: 'Unduh atau cari gambar Pinterest.', ex: '.pin wallpaper minimalis hitam' },
  { cmd: '.sp', cat: 'download', desc: 'Unduh lagu Spotify MP3.', ex: '.sp https://open.spotify.com/track/demo' },
  { cmd: '.sc', cat: 'download', desc: 'Unduh audio SoundCloud.', ex: '.sc https://soundcloud.com/demo/track' },
  { cmd: '.gd', cat: 'download', desc: 'Unduh file publik Google Drive.', ex: '.gd https://drive.google.com/file/d/demo' },
  { cmd: '.mf', cat: 'download', desc: 'Unduh file langsung MediaFire.', ex: '.mf https://mediafire.com/file/demo' },
  { cmd: '.tb', cat: 'download', desc: 'Unduh file dari tautan Terabox.', ex: '.tb https://terabox.com/s/demo' },
  { cmd: '.ts', cat: 'download', desc: 'Konversi paket stiker Telegram ke WA.', ex: '.ts https://t.me/addstickers/demo' },

  // Tools & Edit Foto
  { cmd: '.hd', cat: 'tools', desc: 'Jernihkan foto buram ke HD (.remini).', ex: '.hd' },
  { cmd: '.nobg', cat: 'tools', desc: 'Hapus latar belakang foto (PNG transparan).', ex: '.nobg' },
  { cmd: '.snobg', cat: 'tools', desc: 'Hapus latar foto lalu jadikan stiker WA.', ex: '.snobg' },
  { cmd: '.bgmerah', cat: 'tools', desc: 'Ganti latar pasfoto menjadi merah.', ex: '.bgmerah' },
  { cmd: '.bgbiru', cat: 'tools', desc: 'Ganti latar pasfoto menjadi biru.', ex: '.bgbiru' },
  { cmd: '.recolor', cat: 'tools', desc: 'Warnai foto hitam putih otomatis.', ex: '.recolor' },
  { cmd: '.toimg', cat: 'tools', desc: 'Ubah stiker statis menjadi foto PNG.', ex: '.toimg' },
  { cmd: '.tomp4', cat: 'tools', desc: 'Ubah stiker animasi menjadi MP4.', ex: '.tomp4' },
  { cmd: '.tomp3', cat: 'tools', desc: 'Ekstrak audio MP3 dari video.', ex: '.tomp3' },
  { cmd: '.tts', cat: 'tools', desc: 'Ubah teks menjadi pesan suara VN.', ex: '.tts halo semuanya' },
  { cmd: '.whatmusic', cat: 'tools', desc: 'Deteksi judul lagu dari potongan audio.', ex: '.whatmusic' },
  { cmd: '.ssweb', cat: 'tools', desc: 'Ambil tangkapan layar website.', ex: '.ssweb https://example.com' },
  { cmd: '.upload', cat: 'tools', desc: 'Unggah media jadi tautan langsung.', ex: '.upload' },
  { cmd: '.cekdana', cat: 'tools', desc: 'Cek nama pemilik akun DANA.', ex: '.cekdana 081234567890' },
  { cmd: '.cekgopay', cat: 'tools', desc: 'Cek nama pemilik akun GoPay.', ex: '.cekgopay 081234567890' },
  { cmd: '.cekovo', cat: 'tools', desc: 'Cek nama pemilik akun OVO.', ex: '.cekovo 081234567890' },
  { cmd: '.cekshoope', cat: 'tools', desc: 'Cek nama pemilik akun ShopeePay.', ex: '.cekshoope 081234567890' },
  { cmd: '.cekpln', cat: 'tools', desc: 'Cek nama pelanggan & ID PLN.', ex: '.cekpln 531234567890' },
  { cmd: '.cekbank', cat: 'tools', desc: 'Cek nama pemilik rekening bank.', ex: '.cekbank bca 1234567890' },
  { cmd: '.listbank', cat: 'tools', desc: 'Daftar kode bank untuk .cekbank.', ex: '.listbank' },
  { cmd: '.getcontact', cat: 'tools', desc: 'Cek daftar tag nama nomor HP.', ex: '.getcontact 081234567890' },
  { cmd: '.bypasscf', cat: 'tools', desc: 'Lewati proteksi Cloudflare pada URL.', ex: '.bypasscf https://example.com' },
  { cmd: '.bypasscity', cat: 'tools', desc: 'Lewati shortlink iklan ke URL tujuan.', ex: '.bypasscity https://s.id/demo' },
  { cmd: '.cekredirect', cat: 'tools', desc: 'Lacak rantai redirect sebuah tautan.', ex: '.cekredirect https://bit.ly/demo' },
  { cmd: '.emailcheck', cat: 'tools', desc: 'Validasi format dan domain email.', ex: '.emailcheck user@gmail.com' },
  { cmd: '.tempmail', cat: 'tools', desc: 'Buat alamat email sementara (.cekmail).', ex: '.tempmail' },
  { cmd: '.cuaca', cat: 'tools', desc: 'Info cuaca dan suhu kota saat ini.', ex: '.cuaca Bandung' },
  { cmd: '.tr', cat: 'tools', desc: 'Terjemahkan teks ke berbagai bahasa.', ex: '.tr en selamat pagi' },
  { cmd: '.2fa', cat: 'tools', desc: 'Generate kode 2FA (Authenticator).', ex: '.2fa JBSWY3DPEHPK3PXP' },
  { cmd: '.comparehp', cat: 'tools', desc: 'Bandingkan spesifikasi dua HP.', ex: '.comparehp Poco X6 Pro | Redmi Note 13 Pro' },
  { cmd: '.qrcode', cat: 'tools', desc: 'Buat gambar QR Code PNG dari teks atau tautan.', ex: '.qrcode https://gobeystore.id' },
  { cmd: '.readqr', cat: 'tools', desc: 'Pindai dan baca isi gambar QR Code.', ex: '.readqr' },
  { cmd: '.calc', cat: 'tools', desc: 'Kalkulator matematika presisi langsung di chat.', ex: '.calc (15000 * 3) - 2500' },
  { cmd: '.passgen', cat: 'tools', desc: 'Generator password acak aman (8-64 karakter).', ex: '.passgen 16' },
  { cmd: '.base64', cat: 'tools', desc: 'Encode dan decode teks Base64.', ex: '.base64 encode GOBEYSTORE' },
  { cmd: '.dns', cat: 'tools', desc: 'Cek DNS record (A, MX, NS) sebuah domain.', ex: '.dns github.com' },
  { cmd: '.kurs', cat: 'tools', desc: 'Konversi kurs mata uang real-time.', ex: '.kurs 100 USD IDR' },
  { cmd: '.ipinfo', cat: 'tools', desc: 'Cek lokasi, ISP, dan ASN dari IP atau domain.', ex: '.ipinfo 1.1.1.1' },
  { cmd: '.githubrepo', cat: 'tools', desc: 'Cek bintang, fork, bahasa, dan lisensi repo GitHub.', ex: '.githubrepo WhiskeySockets/Baileys' },
  { cmd: '.yttranscript', cat: 'tools', desc: 'Ambil teks transkrip video YouTube.', ex: '.yttranscript https://youtu.be/dQw4w9WgXcQ' },

  // Stalking
  { cmd: '.igstalk', cat: 'stalk', desc: 'Cek profil dan statistik Instagram.', ex: '.igstalk gobeystore' },
  { cmd: '.ttstalk', cat: 'stalk', desc: 'Cek followers dan likes TikTok.', ex: '.ttstalk gobeystore' },
  { cmd: '.ytstalk', cat: 'stalk', desc: 'Cek info kanal YouTube.', ex: '.ytstalk gadgetin' },
  { cmd: '.githubstalk', cat: 'stalk', desc: 'Cek profil & repo publik GitHub.', ex: '.githubstalk torvalds' },
  { cmd: '.mlstalk', cat: 'stalk', desc: 'Cek nickname, region, & 2x DM MLBB.', ex: '.mlstalk 12345678 2021' },
  { cmd: '.cekml', cat: 'stalk', desc: 'Cek sisa kuota WDP & 2x DM MLBB.', ex: '.cekml 12345678 2021' },
  { cmd: '.heroml', cat: 'stalk', desc: 'Info role dan skill hero MLBB.', ex: '.heroml Fanny' },
  { cmd: '.tebakheroml', cat: 'stalk', desc: 'Kuis tebak nama hero MLBB.', ex: '.tebakheroml' },
  { cmd: '.ffstalk', cat: 'stalk', desc: 'Cek nickname akun Free Fire.', ex: '.ffstalk 123456789' },
  { cmd: '.genshinstalk', cat: 'stalk', desc: 'Cek detail akun Genshin Impact.', ex: '.genshinstalk 800123456' },
  { cmd: '.hokstalk', cat: 'stalk', desc: 'Cek profil akun Honor of Kings.', ex: '.hokstalk 987654321' },
  { cmd: '.robloxstalk', cat: 'stalk', desc: 'Cek avatar dan statistik Roblox.', ex: '.robloxstalk bestbeefyummy' },

  // Search & Islami
  { cmd: '.play', cat: 'search', desc: 'Cari dan kirim lagu MP3 dari judul.', ex: '.play bergema sampai selamanya' },
  { cmd: '.yts', cat: 'search', desc: 'Cari daftar video YouTube.', ex: '.yts tutorial alight motion' },
  { cmd: '.tiktoks', cat: 'search', desc: 'Cari video TikTok via kata kunci.', ex: '.tiktoks preset jedag jedug' },
  { cmd: '.gimage', cat: 'search', desc: 'Cari gambar Google.', ex: '.gimage setup meja hitam' },
  { cmd: '.wallpaper', cat: 'search', desc: 'Cari wallpaper resolusi tinggi.', ex: '.wallpaper amoled dark' },
  { cmd: '.lirik', cat: 'search', desc: 'Tampilkan lirik lagu lengkap.', ex: '.lirik evaluasi hindia' },
  { cmd: '.chord', cat: 'search', desc: 'Cari kunci gitar dan lirik.', ex: '.chord separuh aku' },
  { cmd: '.gempa', cat: 'search', desc: 'Info gempa terkini BMKG.', ex: '.gempa' },
  { cmd: '.resep', cat: 'search', desc: 'Cari bahan dan cara memasak.', ex: '.resep nasi goreng kampung' },
  { cmd: '.kbbi', cat: 'search', desc: 'Cari arti kata baku di KBBI.', ex: '.kbbi pragmatis' },
  { cmd: '.wiki', cat: 'search', desc: 'Ringkasan artikel Wikipedia.', ex: '.wiki Bandung' },
  { cmd: '.jadwalshalat', cat: 'search', desc: 'Jadwal waktu shalat sesuai kota.', ex: '.jadwalshalat Bandung' },
  { cmd: '.surah', cat: 'search', desc: 'Baca ayat Al-Qur\'an & terjemahan.', ex: '.surah 1' },
  { cmd: '.tafsir', cat: 'search', desc: 'Ringkasan tafsir surah Al-Qur\'an.', ex: '.tafsir 112' },
  { cmd: '.kisahnabi', cat: 'search', desc: 'Ringkasan sejarah para Nabi.', ex: '.kisahnabi Yusuf' },
  { cmd: '.ayatkursi', cat: 'search', desc: 'Bacaan Arab, latin, dan arti Ayat Kursi.', ex: '.ayatkursi' },
  { cmd: '.tahlil', cat: 'search', desc: 'Susunan bacaan doa tahlil singkat.', ex: '.tahlil' },
  { cmd: '.doaharian', cat: 'search', desc: 'Kumpulan doa harian dan artinya.', ex: '.doaharian' },
  { cmd: '.niatshalat', cat: 'search', desc: 'Bacaan niat shalat 5 waktu.', ex: '.niatshalat' },

  // Jaga Grup & Admin
  { cmd: '.join', cat: 'group', desc: 'Undang bot masuk ke grup via link undangan.', ex: '.join https://chat.whatsapp.com/DemoLinkGrupGobey' },
  { cmd: '.infogc', cat: 'group', desc: 'Cek info grup dan status pengaman aktif.', ex: '.infogc' },
  { cmd: '.antilink', cat: 'group', desc: 'Blokir tautan di grup (on / off / kick / delete).', ex: '.antilink on' },
  { cmd: '.antitoxic', cat: 'group', desc: 'Filter kata kasar otomatis + peringatan.', ex: '.antitoxic on' },
  { cmd: '.welcome', cat: 'group', desc: 'Sambutan otomatis anggota masuk/keluar.', ex: '.welcome on' },
  { cmd: '.warn', cat: 'group', desc: 'Beri peringatan member (3x otomatis kick).', ex: '.warn @Budi' },
  { cmd: '.resetwarn', cat: 'group', desc: 'Reset jumlah peringatan member ke 0.', ex: '.resetwarn @Budi' },
  { cmd: '.promote', cat: 'group', desc: 'Jadikan member sebagai admin grup.', ex: '.promote @Budi' },
  { cmd: '.demote', cat: 'group', desc: 'Cabut status admin anggota grup.', ex: '.demote @Budi' },
  { cmd: '.tagall', cat: 'group', desc: 'Mention seluruh anggota dengan daftar.', ex: '.tagall info penting' },
  { cmd: '.hidetag', cat: 'group', desc: 'Pengumuman ke semua tanpa daftar tag.', ex: '.hidetag rapat jam 8 malam' },
  { cmd: '.open', cat: 'group', desc: 'Buka chat grup untuk semua anggota.', ex: '.open' },
  { cmd: '.close', cat: 'group', desc: 'Tutup chat grup (hanya admin).', ex: '.close' },
  { cmd: '.kick', cat: 'group', desc: 'Keluarkan anggota dari grup.', ex: '.kick @Budi' },
  { cmd: '.add', cat: 'group', desc: 'Tambahkan nomor ke dalam grup.', ex: '.add 628123456789' },
  { cmd: '.linkgc', cat: 'group', desc: 'Ambil link undangan grup saat ini.', ex: '.linkgc' },
  { cmd: '.setname', cat: 'group', desc: 'Ubah nama grup.', ex: '.setname Komunitas Editor' },
  { cmd: '.setdesc', cat: 'group', desc: 'Perbarui deskripsi grup.', ex: '.setdesc Grup diskusi & preset' },
  { cmd: '.recapgc', cat: 'group', desc: 'Rangkum obrolan grup terbaru dengan AI.', ex: '.recapgc' },
  { cmd: '.roast', cat: 'group', desc: 'Roasting candaan ringan anggota grup.', ex: '.roast @Budi' },
  { cmd: '.shorturl', cat: 'tools', desc: 'Perpendek tautan URL secara gratis.', ex: '.shorturl https://github.com' },
  { cmd: '.expandurl', cat: 'tools', desc: 'Buka tautan pendek ke URL tujuan asli.', ex: '.expandurl https://bit.ly/3xyz' },
  { cmd: '.hash', cat: 'tools', desc: 'Generate hash MD5/SHA256/SHA512.', ex: '.hash sha256 gobeystore' },
  { cmd: '.uuid', cat: 'tools', desc: 'Buat UUID v4 acak.', ex: '.uuid' },
  { cmd: '.waktu', cat: 'tools', desc: 'Cek waktu dunia (WIB, Tokyo, London, Makkah).', ex: '.waktu tokyo' },
  { cmd: '.warna', cat: 'tools', desc: 'Info kode warna HEX, RGB, dan HSL.', ex: '.warna #10b981' },
  { cmd: '.plat', cat: 'tools', desc: 'Cek asal daerah kode plat nomor RI.', ex: '.plat D' },
  { cmd: '.konversi', cat: 'tools', desc: 'Konversi satuan panjang, berat, suhu, data.', ex: '.konversi 10 km mil' },
  { cmd: '.cekweb', cat: 'tools', desc: 'Cek status HTTP dan latency website.', ex: '.cekweb github.com' },
  { cmd: '.cekssl', cat: 'tools', desc: 'Cek masa berlaku sertifikat SSL domain.', ex: '.cekssl github.com' },
  { cmd: '.whoisdomain', cat: 'tools', desc: 'Cek status dan expired domain via RDAP.', ex: '.whoisdomain github.com' },
  { cmd: '.barcode', cat: 'tools', desc: 'Buat gambar Barcode Code128 siap scan.', ex: '.barcode 899123456789' },
  { cmd: '.chart', cat: 'tools', desc: 'Buat grafik batang dari data angka.', ex: '.chart Jan:40, Feb:75, Mar:60' },
  { cmd: '.wm', cat: 'stiker', desc: 'Ubah nama pack & author stiker WA.', ex: '.wm GOBEY | Bot' },
  { cmd: '.smeme', cat: 'stiker', desc: 'Tambah teks atas/bawah pada stiker.', ex: '.smeme Halo | Dunia' },
  { cmd: '.emojimix', cat: 'stiker', desc: 'Gabungkan dua emoji jadi stiker WA.', ex: '.emojimix 😂+🔥' },
  { cmd: '.rvo', cat: 'tools', desc: 'Buka media sekali lihat (View Once).', ex: '.rvo' },
  { cmd: '.tovn', cat: 'tools', desc: 'Ubah audio MP3 menjadi Voice Note.', ex: '.tovn' },
  { cmd: '.bass', cat: 'tools', desc: 'Efek bass boost pada audio/VN.', ex: '.bass' },
  { cmd: '.getpp', cat: 'tools', desc: 'Ambil foto profil WhatsApp target.', ex: '.getpp @Budi' },
  { cmd: '.afk', cat: 'group', desc: 'Pasang status AFK otomatis di grup.', ex: '.afk lagi makan' },
  { cmd: '.poll', cat: 'group', desc: 'Buat polling voting native WhatsApp.', ex: '.poll Mabar? | Gas | Besok' },
  { cmd: '.suit', cat: 'group', desc: 'Main batu gunting kertas lawan bot.', ex: '.suit batu' },
  { cmd: '.tebakkata', cat: 'group', desc: 'Kuis tebak kata interaktif.', ex: '.tebakkata' },
  { cmd: '.mathquiz', cat: 'group', desc: 'Kuis hitung cepat interaktif.', ex: '.mathquiz' },
  { cmd: '.anime', cat: 'search', desc: 'Cari info, skor, dan sinopsis anime.', ex: '.anime Frieren' },
  { cmd: '.kripto', cat: 'search', desc: 'Cek harga kripto real-time (USD & IDR).', ex: '.kripto btc' },
  { cmd: '.steam', cat: 'search', desc: 'Cek harga game Steam dalam Rupiah.', ex: '.steam GTA V' },
  { cmd: '.murottal', cat: 'search', desc: 'Kirim audio MP3 murottal Al-Qur\'an.', ex: '.murottal 1' },
  { cmd: '.hadits', cat: 'search', desc: 'Baca hadits sahih lengkap terjemahan.', ex: '.hadits bukhari 1' },
  { cmd: '.harilibur', cat: 'search', desc: 'Kalender hari libur nasional Indonesia.', ex: '.harilibur' },
  { cmd: '.itunes', cat: 'search', desc: 'Cari lagu dan kirim preview audio 30 detik.', ex: '.itunes Hindia' },
  { cmd: '.radio', cat: 'search', desc: 'Cari tautan streaming radio online.', ex: '.radio Indonesia' },
  { cmd: '.cekkhodam', cat: 'group', desc: 'Hiburan cek khodam dari nama.', ex: '.cekkhodam Budi' }
];

let activeCat = 'all';

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove('show'), 1700);
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(`Disalin: ${text}`)).catch(() => showToast(text));
  } else {
    showToast(text);
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

function escapeAttr(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function renderTabs() {
  const wrap = document.getElementById('catTabs');
  if (!wrap) return;
  wrap.innerHTML = CATEGORIES.map(c => {
    const count = c.id === 'all' ? COMMANDS.length : COMMANDS.filter(x => x.cat === c.id).length;
    return `<button class="tab-btn ${activeCat === c.id ? 'active' : ''}" onclick="setCat('${c.id}')">${c.label} (${count})</button>`;
  }).join('');
}

function setCat(id) {
  activeCat = id;
  renderTabs();
  renderCommands();
}

function renderCommands() {
  const searchEl = document.getElementById('searchCmd');
  const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
  const filtered = COMMANDS.filter(item => {
    const matchCat = activeCat === 'all' || item.cat === activeCat;
    const matchQ = !q || item.cmd.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.ex.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const statEl = document.getElementById('statTotalCmd');
  if (statEl) statEl.textContent = `${COMMANDS.length}`;
  const countEl = document.getElementById('cmdCountLabel');
  if (countEl) countEl.textContent = `${filtered.length} / ${COMMANDS.length} perintah`;

  const grid = document.getElementById('cmdGrid');
  if (!grid) return;
  if (!filtered.length) {
    grid.innerHTML = `<div class="cmd-card" style="grid-column:1/-1;"><div class="cmd-desc">Perintah "<strong>${escapeHtml(q)}</strong>" tidak ditemukan.</div></div>`;
    return;
  }

  const catName = Object.fromEntries(CATEGORIES.map(c => [c.id, c.label]));
  grid.innerHTML = filtered.map(item => `
    <div class="cmd-card">
      <div class="cmd-head">
        <span class="cmd-code">${escapeHtml(item.cmd)}</span>
        <span class="cmd-cat">${escapeHtml(catName[item.cat] || item.cat)}</span>
      </div>
      <div class="cmd-desc">${escapeHtml(item.desc)}</div>
      <div class="cmd-example">${escapeHtml(item.ex)}</div>
      <div class="cmd-actions">
        <button class="cmd-btn" onclick="copyText('${escapeAttr(item.ex)}')">Salin</button>
        <button class="cmd-btn try" onclick="runSimFromCard('${escapeAttr(item.ex)}')">Coba</button>
      </div>
    </div>
  `).join('');
}

function nowTime() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function appendMessage(role, text, widgetHtml = '') {
  const body = document.getElementById('chatBody');
  if (!body) return;
  const row = document.createElement('div');
  row.className = `msg-row ${role}`;
  const formatted = escapeHtml(text)
    .replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>')
    .replace(/`([^`\n]+)`/g, '<code>$1</code>');
  row.innerHTML = `<div class="bubble">${formatted}${widgetHtml}</div><div class="msg-time">${nowTime()}</div>`;
  body.appendChild(row);
  body.scrollTop = body.scrollHeight;
}

function buildQrSvgHtml() {
  const pattern = [
    1,1,1,0,1,1,1, 1,0,1,1,1,0,1, 1,1,1,0,1,1,1,
    0,1,0,1,0,1,0, 1,0,1,1,0,1,1, 1,1,0,0,1,0,1, 1,1,1,0,1,1,0
  ];
  return `<div class="qr-box">${pattern.map(v => `<div class="qr-cell ${v ? '' : 'w'}"></div>`).join('')}</div>`;
}

function generateBotResponse(rawInput) {
  const input = String(rawInput || '').trim();
  const lower = input.toLowerCase();
  const clean = lower.startsWith('.') ? input.slice(1).trim() : input;
  const parts = clean.split(/\s+/);
  const cmd = (parts[0] || '').toLowerCase();
  const arg = parts.slice(1).join(' ').trim();

  // Menu Utama & Sub-menu Prioritas
  if (cmd === 'menu' || cmd === 'help' || cmd === 'start') {
    return {
      text: `*GOBEYSTORE — MENU UTAMA*\n\n• \`.katalog\` — Katalog AM Premium 1 Tahun\n• \`.aimenu\` — AI, VN, Stiker, Sound Sticker, Maker\n• \`.tools\` — Edit Foto, Cek Rekening, Stalking, Islami\n• \`.download\` — TikTok, IG, YT, Spotify, Preset AM\n• \`.group\` — Undang Bot (.join) & Jaga Grup`,
      widget: `
        <div class="sim-widget">
          <div class="sim-widget-title">BUKA SUB-MENU</div>
          <div class="sim-widget-actions">
            <button class="sim-action-btn primary" onclick="sendUserMessage('.katalog')">.katalog</button>
            <button class="sim-action-btn" onclick="sendUserMessage('.aimenu')">.aimenu</button>
            <button class="sim-action-btn" onclick="sendUserMessage('.tools')">.tools</button>
            <button class="sim-action-btn" onclick="sendUserMessage('.download')">.download</button>
            <button class="sim-action-btn" onclick="sendUserMessage('.group')">.group</button>
          </div>
        </div>
      `
    };
  }
  if (cmd === 'aimenu') {
    return { text: `*MENU AI & MAKER*\n\n• AI: \`.ai\`, \`.vn\`, \`.deep\`, \`.vision\`, \`.ocr\`, \`.web\`, \`.coding\`, \`.run\`\n• Stiker: \`.s\`, \`.sa\`, \`.sa asli\`, \`.siapsound\`, \`.brat\`, \`.bratvid\`, \`.qc\`\n• Maker: \`.img\`, \`.jadianime\`, \`.jadighibli\`, \`.tofigure\`, \`.fakeml\`` };
  }
  if (cmd === 'tools') {
    return { text: `*MENU TOOLS & STALKING*\n\n• Foto: \`.hd\`, \`.nobg\`, \`.snobg\`, \`.bgmerah\`, \`.bgbiru\`, \`.recolor\`\n• Cek: \`.cekdana\`, \`.cekgopay\`, \`.cekovo\`, \`.cekbank\`, \`.cekpln\`, \`.getcontact\`\n• Stalk: \`.igstalk\`, \`.ttstalk\`, \`.mlstalk\`, \`.cekml\`, \`.robloxstalk\`\n• Islami: \`.jadwalshalat\`, \`.surah\`, \`.ayatkursi\`, \`.doaharian\`` };
  }
  if (cmd === 'download') {
    return { text: `*MENU DOWNLOADER & PRESET*\n\n• Universal: \`.dl <link>\`, \`.preset <link_tt>\`\n• Sosmed: \`.tt\`, \`.ttslide\`, \`.ttmp3\`, \`.ig\`, \`.yt\`, \`.ytmp3\`, \`.fb\`, \`.tw\`, \`.cc\`, \`.pin\`\n• Musik & Cloud: \`.sp\`, \`.sc\`, \`.gd\`, \`.mf\`, \`.tb\`, \`.ts\`` };
  }
  if (cmd === 'group') {
    return { text: `*MENU JAGA GRUP & ADMIN*\n\n• Undang & Info: \`.join <linkgrup>\`, \`.infogc\`\n• Pengaman: \`.antilink on/off/kick\`, \`.antitoxic on/off\`, \`.welcome on/off\`, \`.warn\`, \`.resetwarn\`\n• Admin: \`.promote\`, \`.demote\`, \`.tagall\`, \`.hidetag\`, \`.open\`, \`.close\`, \`.kick\`, \`.add\`, \`.recapgc\`` };
  }

  // Katalog AM Premium
  if (cmd === 'katalog' || cmd === 'am' || cmd === 'produk' || cmd === 'list') {
    return {
      text: `*KATALOG AM PREMIUM 1 TAHUN*\n\n1. *amauto* — Email Generator (Rp 500)\n2. *ammanual* — Email Pribadi (Rp 1.000)\n\nOrder QRIS: \`.qr amauto\` / \`.qr ammanual\`\nOrder Saldo: \`.tp amauto\``,
      widget: `
        <div class="sim-widget">
          <div class="sim-widget-title">PILIH PAKET</div>
          <div class="sim-widget-actions">
            <button class="sim-action-btn primary" onclick="sendUserMessage('.qr amauto')">amauto (Rp 500)</button>
            <button class="sim-action-btn" onclick="sendUserMessage('.qr ammanual')">ammanual (Rp 1.000)</button>
            <button class="sim-action-btn" onclick="sendUserMessage('.amsolusi')">.amsolusi</button>
          </div>
        </div>
      `
    };
  }
  if (cmd === 'qr' || cmd === 'qris' || cmd === 'tp' || cmd === 'beli' || cmd === 'order') {
    const isManual = (arg || '').toLowerCase().includes('manual');
    const paket = isManual ? 'AM Premium 1 Tahun (Email Pribadi)' : 'AM Premium 1 Tahun (Email Generator)';
    const harga = isManual ? 'Rp 1.000' : 'Rp 500';
    const unik = isManual ? 'Rp 1.017' : 'Rp 517';
    if (cmd === 'tp') {
      return { text: `*ORDER SALDO LUNAS*\nProduk: *${paket}*\nPotong Saldo: *${harga}*\n${isManual ? 'Kirim email pribadimu lalu ketik `.amlink`.' : 'Akun aktif: `am.auto912@gobey.id` (1 Tahun).'}` };
    }
    return {
      text: `*INVOICE QRIS OTOMATIS*\nProduk: *${paket}*\nNominal: *${unik}* (berlaku 10 menit)`,
      widget: `
        <div class="sim-widget">
          <div class="sim-widget-title">QRIS (${unik})</div>
          ${buildQrSvgHtml()}
          <div class="sim-widget-actions">
            <button class="sim-action-btn primary" onclick="simulateAmPaid(${isManual})">Simulasi Lunas</button>
          </div>
        </div>
      `
    };
  }
  if (cmd === 'amlink') return { text: `*LINK AKTIVASI DIKIRIM*\nCek kotak masuk / Spam email lalu verifikasi dengan \`.amaktif <link>\`.` };
  if (cmd === 'amaktif') return { text: `*AKTIVASI BERHASIL*\nAkun Alight Motion berstatus Premium 1 Tahun. Jika sewaktu-waktu gagal, server Firebase Alight Motion sedang penuh—tunggu beberapa saat lalu ulangi.` };
  if (cmd === 'amsolusi') return { text: `*SOLUSI AM PREMIUM*\n1. Error 404: verifikasi link via \`.amaktif <link>\`.\n2. Masih Free: logout lalu login ulang di aplikasi AM.\n3. Gagal aktivasi: server Firebase sedang penuh, tunggu beberapa saat.` };

  // AI & Coding
  if (cmd === 'ai' || cmd === 'tanya') {
    const q = arg.toLowerCase();
    if (!arg) return { text: `Tulis pertanyaan setelah \`.ai\`. Contoh: \`.ai cara buat sound sticker\`` };
    if (q.includes('sound') || q.includes('stiker') || q.includes('sa')) return { text: `Balas video lalu ketik \`.sa\` (kotak 1:1) atau \`.sa asli\` (rasio penuh). Durasi bawaan 15 detik, maksimal 60 detik.` };
    if (q.includes('join') || q.includes('grup')) return { text: `Ketik \`.join https://chat.whatsapp.com/...\` untuk mengundang bot. Setelah masuk, jadikan bot admin lalu aktifkan \`.antilink on\` atau \`.welcome on\`.` };
    return { text: `Ringkasan untuk "${arg}": Bot merespons langsung ke inti. Gunakan \`.deep\` untuk analisis panjang atau \`.vn\` untuk jawaban suara.` };
  }
  if (cmd === 'vn' || cmd === 'aivn') return { text: `Balasan: "${arg || 'Halo, selamat datang di GOBEYSTORE.'}"\n[Voice Note OGG/Opus — 0:04]` };
  if (cmd === 'transkrip' || cmd === 'stt') return { text: `*TRANSKRIP VN*\n"Halo min, cara pakai preset Alight Motion di bot ini gimana?"` };
  if (cmd === 'ingatkan' || cmd === 'reminder') return { text: `*PENGINGAT AKTIF*\nPesan: *${arg || 'Cek tugas'}*` };
  if (cmd === 'deep') return { text: `*ANALISIS MENDALAM*\nTopik: *${arg || 'SSD NVMe vs SATA'}*\nNVMe (PCIe, hingga 7.000 MB/s) jauh lebih cepat dari SATA (~550 MB/s) untuk OS dan editing video.` };
  if (cmd === 'uncen') return { text: `*MODE BEBAS*\nPremis: Penjaga menara menerima panggilan darurat dari ruang bawah tanah menaranya sendiri.` };
  if (cmd === 'vision') return { text: `*ANALISIS FOTO*\nMeja kerja bernuansa hitam dengan monitor ultrawide dan keyboard mekanikal.` };
  if (cmd === 'ocr') return { text: `*TEKS OCR*\n"INVOICE #GB-2026 | Total: Rp 1.000 | LUNAS"` };
  if (cmd === 'web' || cmd === 'browse') return { text: `*RINGKASAN WEB*\nPoin utama untuk *${arg || 'info terbaru'}* dirangkum dari 3 sumber terkini.` };
  if (cmd === 'cai') { const [c] = (arg || 'Detektif').split('|'); return { text: `*${c.trim()}*: "Perhatikan detail kecil—jawabannya biasanya tersembunyi di sana."` }; }
  if (cmd === 'persona') return { text: `Gaya bicara AI diubah ke mode *${arg || 'santai'}*.` };
  if (cmd === 'memori' || cmd === 'resetmemori') return { text: `*MEMORI AI*\nTersimpan 3 fakta ringkas sesi ini. Ketik \`.resetmemori\` untuk hapus.` };
  if (cmd === 'stopai' || cmd === 'resetai') return { text: `Sesi AI direset ke konteks baru.` };
  if (cmd === 'coding' || cmd === 'code') return { text: `\`const rupiah = n => new Intl.NumberFormat('id-ID', { style:'currency', currency:'IDR', maximumFractionDigits:0 }).format(n);\`` };
  if (cmd === 'buatfile') return { text: `[Dokumen Dikirim: ${(arg.split(/\s+/)[0] || 'script.js')}]` };
  if (cmd === 'fixcode' || cmd === 'cekfile') return { text: `*PERBAIKAN KODE*\nError baris 14 (variabel belum terdefinisi) sudah diperbaiki.` };
  if (cmd === 'run' || cmd === 'exec') return { text: `*SANDBOX JS*\nOutput: \`100\` (12 ms)` };
  if (cmd === 'carbon') return { text: `[Gambar Kode Carbon Dikirim]\n\`${arg || 'const total = 1000;'}\`` };

  // Stiker & Maker
  if (cmd === 's' || cmd === 'stiker') return { text: `[Stiker WebP HD Dikirim — Pack: GOBEYSTORE]\n\nStiker berhasil dibuat. Lihat koleksi stiker lainnya di saluran kami:\nhttps://whatsapp.com/channel/0029Vb9Q2rtGJP889zqQCL42` };
  if (cmd === 'sa' || cmd === 'saudio' || cmd === 'ss') {
    const isAsli = arg.toLowerCase().includes('asli');
    return {
      text: `*SOUND STICKER SIAP*\nRasio: *${isAsli ? 'Asli' : 'Kotak 1:1'}* | Durasi: *15s*\n[Stiker WebP + Audio OGG/Opus dikirim]\n\nLihat koleksi stiker lainnya di saluran kami:\nhttps://whatsapp.com/channel/0029Vb9Q2rtGJP889zqQCL42`,
      widget: `
        <div class="sim-widget">
          <div class="sim-widget-title">PILIH RASIO</div>
          <div class="sim-widget-actions">
            <button class="sim-action-btn ${!isAsli ? 'primary' : ''}" onclick="sendUserMessage('.sa')">Kotak 1:1</button>
            <button class="sim-action-btn ${isAsli ? 'primary' : ''}" onclick="sendUserMessage('.sa asli')">Rasio Asli</button>
          </div>
        </div>
      `
    };
  }
  if (cmd === 'siapsound') return { text: `[Video MP4 5 Detik Dikirim — Siap Sound Sticker WA]` };
  if (cmd === 'brat') return { text: `[Stiker Brat Dikirim: "${arg || 'santai aja'}"]` };
  if (cmd === 'bratvid') return { text: `[Stiker Brat Animasi Dikirim: "${arg || 'lagi sibuk'}"]` };
  if (cmd === 'qc') return { text: `[Stiker Quote Chat Dikirim: "${arg || 'besok libur'}"]` };
  if (cmd === 'attp') return { text: `[Stiker ATTP Dikirim: "${arg || 'GOBEYSTORE'}"]` };
  if (cmd === 'img') return { text: `[Gambar AI 1024x1024 Dikirim: "${arg || 'kucing pakai kacamata hitam'}"]` };
  if (cmd === 'buatlogo') return { text: `[Logo Minimalis Dikirim: "${arg || 'Kopi Senja'}"]` };
  if (cmd === 'stikerai') return { text: `[Stiker AI WebP Dikirim: "${arg || 'panda minum es teh'}"]` };
  if (['jadianime', 'jadighibli', 'jadicyberpunk', 'tofigure'].includes(cmd)) return { text: `[Foto Transformasi *${cmd}* HD Dikirim]` };
  if (cmd === 'ephoto') return { text: `[Gambar Ephoto360 Dikirim: "${arg || 'blueneon GOBEY'}"]` };
  if (cmd === 'fakeml') {
    const [u = 'GOBEY', r = 'Mythical Immortal', b = 'glorious'] = (arg || 'GOBEY | Mythical Immortal | glorious').split('|').map(s => s.trim());
    return {
      text: `*FAKE MLBB PROFILE SIAP*`,
      widget: `
        <div class="sim-widget">
          <div class="ml-card">
            <div class="ml-ava"><svg class="icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></div>
            <div class="ml-info">
              <strong>${escapeHtml(u)}</strong>
              <span>Rank: ${escapeHtml(r)}</span>
              <span>Border: ${escapeHtml(b)}</span>
            </div>
          </div>
        </div>
      `
    };
  }

  // Downloader
  if (cmd === 'dl' || cmd === 'tt') return { text: `[Video MP4 No WM 1080p Dikirim]` };
  if (cmd === 'preset') return { text: `*PRESET AM DITEMUKAN*\n• 5MB: https://alightcreative.com/am/share/u/demo/p/5mb\n• XML: https://drive.google.com/file/d/demo_xml` };
  if (cmd === 'ttslide') return { text: `[4 Foto Slide TikTok HD Dikirim]` };
  if (cmd === 'ttmp3') return { text: `[Audio TikTok MP3 Dikirim — 0:32]` };
  if (cmd === 'ig') return { text: `[Media Instagram Reels/Foto HD Dikirim]` };
  if (cmd === 'yt') return { text: `[Video YouTube MP4 720p Dikirim]` };
  if (cmd === 'ytmp3') return { text: `[Audio YouTube MP3 192kbps Dikirim]` };
  if (cmd === 'fb') return { text: `[Video Facebook HD Dikirim]` };
  if (cmd === 'tw') return { text: `[Media X / Twitter HD Dikirim]` };
  if (cmd === 'th') return { text: `[Media Threads HD Dikirim]` };
  if (cmd === 'cc') return { text: `[Template CapCut No WM Dikirim]` };
  if (cmd === 'pin') return { text: `[Gambar Pinterest HD Dikirim: "${arg || 'wallpaper hitam'}"]` };
  if (cmd === 'sp') return { text: `[Lagu Spotify MP3 Dikirim]` };
  if (cmd === 'sc') return { text: `[Audio SoundCloud MP3 Dikirim]` };
  if (cmd === 'gd') return { text: `[File Google Drive Dikirim]` };
  if (cmd === 'mf') return { text: `[File MediaFire Dikirim — 3.8 MB]` };
  if (cmd === 'tb') return { text: `[File Terabox Dikirim]` };
  if (cmd === 'ts') return { text: `[Paket Stiker Telegram Dikonversi ke WA]` };

  // Tools
  if (cmd === 'hd') return { text: `[Foto HD Dikirim: 720x960 -> 2160x2880]` };
  if (cmd === 'nobg') return { text: `[PNG Transparan Dikirim]` };
  if (cmd === 'snobg') return { text: `[Stiker No-Background Dikirim]` };
  if (cmd === 'bgmerah') return { text: `[Pasfoto Latar Merah Dikirim]` };
  if (cmd === 'bgbiru') return { text: `[Pasfoto Latar Biru Dikirim]` };
  if (cmd === 'recolor') return { text: `[Foto Berwarna Otomatis Dikirim]` };
  if (cmd === 'toimg') return { text: `[Stiker Dikonversi ke PNG]` };
  if (cmd === 'tomp4') return { text: `[Stiker Animasi Dikonversi ke MP4]` };
  if (cmd === 'tomp3') return { text: `[Audio MP3 Diekstrak dari Video]` };
  if (cmd === 'tts') return { text: `[Voice Note TTS Dikirim: "${arg || 'halo semuanya'}"]` };
  if (cmd === 'whatmusic') return { text: `*TERDETEKSI:* Evaluasi — Hindia` };
  if (cmd === 'ssweb') return { text: `[Screenshot Web Dikirim: ${arg || 'https://example.com'}]` };
  if (cmd === 'upload') return { text: `*URL MEDIA:* https://cdn.gobeystore.demo/file_8821.jpg` };
  if (cmd === 'cekdana') return { text: `*DANA* (${arg || '081234567890'}): BUDI SANTOSO` };
  if (cmd === 'cekgopay') return { text: `*GOPAY* (${arg || '081234567890'}): BUDI SANTOSO` };
  if (cmd === 'cekovo') return { text: `*OVO* (${arg || '081234567890'}): BUDI SANTOSO` };
  if (cmd === 'cekshoope') return { text: `*SHOPEEPAY* (${arg || '081234567890'}): budi.santoso` };
  if (cmd === 'cekpln') return { text: `*PLN* (${arg || '531234567890'}): BUDI SANTOSO — R1/1300VA` };
  if (cmd === 'cekbank') return { text: `*REKENING* (${arg || 'bca 1234567890'}): BUDI SANTOSO (Valid)` };
  if (cmd === 'listbank') return { text: `*KODE BANK:* \`bca\`, \`bri\`, \`bni\`, \`mandiri\`, \`bsi\`, \`seabank\`` };
  if (cmd === 'getcontact') return { text: `*TAG NOMOR:* Budi Kantor, Mas Budi Desain, Budi WA` };
  if (cmd === 'bypasscf') return { text: `*BYPASS CF:* HTTP 200 OK — ${arg || 'https://example.com'}` };
  if (cmd === 'bypasscity') return { text: `*URL TUJUAN:* https://drive.google.com/file/d/tujuan_asli` };
  if (cmd === 'cekredirect') return { text: `*REDIRECT:* 301 -> https://tujuan-akhir.example.com (200)` };
  if (cmd === 'emailcheck') return { text: `*EMAIL:* ${arg || 'user@gmail.com'} — Valid & MX Aktif` };
  if (cmd === 'tempmail') return { text: `*TEMPMAIL:* \`temp9421@inbox-demo.io\` (cek: \`.cekmail\`)` };
  if (cmd === 'cuaca') return { text: `*CUACA ${String(arg || 'BANDUNG').toUpperCase()}:* Berawan, 24°C, Lembap 78%` };
  if (cmd === 'tr') return { text: `*TERJEMAHAN:* "Good morning"` };
  if (cmd === '2fa') return { text: `*KODE 2FA:* *482 915* (sisa 24 detik)` };
  if (cmd === 'comparehp') return { text: `*PERBANDINGAN:* ${arg || 'Poco X6 Pro | Redmi Note 13 Pro'} — Poco unggul performa gaming, Redmi unggul kamera 200MP.` };
  if (cmd === 'qrcode' || cmd === 'qrgen') return { text: `*QR CODE SIAP*\nIsi: ${arg || 'https://gobeystore.id'}`, widget: `<div class="sim-widget">${buildQrSvgHtml()}</div>` };
  if (cmd === 'readqr' || cmd === 'scanqr') return { text: `*HASIL SCAN QR CODE*\nhttps://gobeystore.id` };
  if (cmd === 'calc' || cmd === 'hitung') return { text: `*KALKULATOR*\n• Soal : \`${arg || '(15000 * 3) - 2500'}\`\n• Hasil : *42.500*` };
  if (cmd === 'passgen' || cmd === 'genpass') return { text: `*PASSWORD GENERATOR (${arg || '16'} karakter)*\n\`K9#mP2$vL8@xQ4!n\`` };
  if (cmd === 'base64') return { text: `*BASE64 ENCODE*\n\`R09CRVlTVE9SRQ==\`` };
  if (cmd === 'dns') return { text: `*DNS LOOKUP: ${arg || 'github.com'}*\n• A : 140.82.121.4\n• MX : aspmx.l.google.com\n• NS : dns1.p08.nsone.net` };
  if (cmd === 'kurs') return { text: `*KONVERSI KURS*\n• 100 USD = *1.585.000 IDR*\n• Rate: 1 USD = 15.850 IDR` };
  if (cmd === 'ipinfo') return { text: `*INFO IP / DOMAIN*\n• Query : \`${arg || '1.1.1.1'}\`\n• Lokasi : Sydney, Australia\n• ISP : Cloudflare, Inc.` };
  if (cmd === 'githubrepo' || cmd === 'ghrepo') return { text: `*GITHUB REPOSITORY*\n• Repo : *${arg || 'WhiskeySockets/Baileys'}*\n• Bahasa : TypeScript\n• Lisensi : MIT` };
  if (cmd === 'yttranscript') return { text: `*TRANSKRIP YT:* [00:00] Halo semuanya, hari ini kita bahas setting preset...` };

  // Stalking
  if (cmd === 'igstalk') return { text: `*IG @${arg || 'gobeystore'}:* 12.4K Followers &middot; 94 Post` };
  if (cmd === 'ttstalk') return { text: `*TIKTOK @${arg || 'gobeystore'}:* 28.9K Followers &middot; 412K Likes` };
  if (cmd === 'ytstalk') return { text: `*YT ${arg || 'GadgetIn'}:* 13.1M Subscriber &middot; 1.4K Video` };
  if (cmd === 'githubstalk') return { text: `*GITHUB ${arg || 'torvalds'}:* 8 Repo Publik &middot; 225K Followers` };
  if (cmd === 'mlstalk') return { text: `*MLBB:* GOBEY.PRO &middot; Region ID &middot; 2x DM Tersedia` };
  if (cmd === 'cekml') return { text: `*CEK WDP MLBB:* Kuota 8/10 tersisa &middot; First Recharge 2x Aktif` };
  if (cmd === 'heroml') return { text: `*HERO ${String(arg || 'FANNY').toUpperCase()}:* Assassin / Jungle — Mobilitas kabel tinggi.` };
  if (cmd === 'tebakheroml') return { text: `*KUIS HERO ML:* Assassin dua pedang pengguna kabel baja. Siapa dia?` };
  if (cmd === 'ffstalk') return { text: `*FREE FIRE:* GOBEY_FF (Region ID)` };
  if (cmd === 'genshinstalk') return { text: `*GENSHIN:* Traveler &middot; AR 60 &middot; WL 8` };
  if (cmd === 'hokstalk') return { text: `*HOK:* GOBEY_HOK (Global)` };
  if (cmd === 'robloxstalk') return { text: `*ROBLOX ${arg || 'bestbeefyummy'}:* Online &middot; 142 Friends [Avatar Dikirim]` };

  // Search & Islami
  if (cmd === 'play') return { text: `[Audio MP3 Dikirim: *${arg || 'Bergema Sampai Selamanya'}* — 3:52]` };
  if (cmd === 'yts') return { text: `*YOUTUBE:* 1. Tutorial AM Pemula (08:14) | 2. Import Preset XML (04:22)` };
  if (cmd === 'tiktoks') return { text: `[Video TikTok Teratas Dikirim: *${arg || 'preset jedag jedug'}*]` };
  if (cmd === 'gimage') return { text: `[Gambar Google HD Dikirim: *${arg || 'setup meja hitam'}*]` };
  if (cmd === 'wallpaper') return { text: `[Wallpaper 4K Dikirim: *${arg || 'amoled dark'}*]` };
  if (cmd === 'lirik') return { text: `*LIRIK:* "Yang lalu biarlah berlalu, mulai lagi hari ini dengan tenang..."` };
  if (cmd === 'chord') return { text: `*CHORD:* Intro Am F C G | Bait Am F C G` };
  if (cmd === 'gempa') return { text: `*BMKG:* M 4.8 &middot; Kedalaman 15 km &middot; Tidak berpotensi tsunami.` };
  if (cmd === 'resep') return { text: `*RESEP NASI GORENG:* Tumis bumbu halus, masukkan telur, aduk nasi & kecap.` };
  if (cmd === 'kbbi') return { text: `*KBBI (${arg || 'pragmatis'}):* bersifat praktis dan berguna bagi umum.` };
  if (cmd === 'wiki') return { text: `*WIKI (${arg || 'Bandung'}):* Ibu kota Jawa Barat, pusat pendidikan & industri kreatif.` };
  if (cmd === 'jadwalshalat') return { text: `*SHALAT ${String(arg || 'BANDUNG').toUpperCase()}:* Subuh 04:21 | Dzuhur 11:48 | Ashar 15:11 | Maghrib 17:58 | Isya 19:10` };
  if (cmd === 'surah') return { text: `*AL-FATIHAH (1):* Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.` };
  if (cmd === 'tafsir') return { text: `*TAFSIR AL-IKHLAS (112):* Menegaskan keesaan Allah secara mutlak.` };
  if (cmd === 'kisahnabi') return { text: `*KISAH NABI ${String(arg || 'YUSUF').toUpperCase()}:* Teladan kesabaran dan kebijaksanaan memimpin Mesir.` };
  if (cmd === 'ayatkursi') return { text: `*AYAT KURSI (QS 2:255):* Allahu laa ilaaha illaa huwal hayyul qayyuum...` };
  if (cmd === 'tahlil') return { text: `*TAHLIL SINGKAT:* Al-Fatihah -> Al-Ikhlas, Al-Falaq, An-Nas -> Tahlil -> Doa.` };
  if (cmd === 'doaharian') return { text: `*DOA BELAJAR:* "Rabbi zidnii 'ilmaa, warzuqnii fahmaa."` };
  if (cmd === 'niatshalat') return { text: `*NIAT SUBUH:* Ushalli fardhash shubhi rak'ataini...` };

  // Jaga Grup & Admin
  if (cmd === 'join') return { text: `✅ Bot berhasil bergabung ke grup.\nKetik \`.infogc\` di dalam grup untuk mengatur \`.antilink\`, \`.antitoxic\`, dan \`.welcome\`.` };
  if (cmd === 'infogc') return { text: `*INFO & PENGAMAN GRUP*\nGrup: Komunitas Editor\nBot: Admin ✅\n• Antilink: *AKTIF (DELETE)*\n• Antitoxic: *AKTIF*\n• Welcome: *AKTIF*` };
  if (cmd === 'antilink') {
    const mode = (arg || 'on').toLowerCase();
    if (mode === 'off') return { text: `Antilink grup *dinonaktifkan*.` };
    return { text: `✅ Antilink grup *diaktifkan* (mode: *${mode === 'kick' ? 'Hapus + Kick' : 'Hapus + Peringatan 3x'}*).` };
  }
  if (cmd === 'antitoxic') return { text: arg.toLowerCase() === 'off' ? `Antitoxic grup *dinonaktifkan*.` : `✅ Antitoxic grup *diaktifkan* (pesan kasar dihapus + peringatan 3x).` };
  if (cmd === 'welcome') return { text: arg.toLowerCase() === 'off' ? `Sambutan anggota baru *dinonaktifkan*.` : `✅ Sambutan anggota baru (*Welcome*) diaktifkan.` };
  if (cmd === 'warn') return { text: `⚠️ Peringatan *1/3* untuk ${arg || '@Budi'}. Mencapai 3/3 otomatis dikeluarkan.` };
  if (cmd === 'resetwarn') return { text: `✅ Peringatan ${arg || '@Budi'} direset ke 0/3.` };
  if (cmd === 'promote') return { text: `✅ ${arg || '@Budi'} sekarang menjadi Admin grup.` };
  if (cmd === 'demote') return { text: `✅ Status Admin ${arg || '@Budi'} dicabut.` };
  if (cmd === 'tagall') return { text: `*TAGALL:* ${arg || 'Info penting'}\n• @Budi • @Rina • @Dika` };
  if (cmd === 'hidetag') return { text: `${arg || 'Rapat jam 8 malam.'}\n_(Semua anggota menerima notifikasi)_` };
  if (cmd === 'open') return { text: `Chat grup *dibuka* untuk semua anggota.` };
  if (cmd === 'close') return { text: `Chat grup *ditutup* (hanya admin).` };
  if (cmd === 'kick') return { text: `Anggota ${arg || '@Budi'} dikeluarkan dari grup.` };
  if (cmd === 'add') return { text: `Nomor ${arg || '628123456789'} ditambahkan ke grup.` };
  if (cmd === 'linkgc') return { text: `*LINK GRUP:* https://chat.whatsapp.com/DemoLinkGrupGobey` };
  if (cmd === 'setname') return { text: `Nama grup diubah menjadi *${arg || 'Komunitas Editor'}*.` };
  if (cmd === 'setdesc') return { text: `Deskripsi grup berhasil diperbarui.` };
  if (cmd === 'recapgc') return { text: `*RANGKUMAN GRUP*\n1. Bahas import preset 5MB.\n2. Jadwal mabar jam 20.00 WIB.` };
  if (cmd === 'roast') return { text: `*ROAST ${arg || '@Budi'}:* Online 24 jam, giliran ditag tugas langsung hilang sinyal.` };
  if (cmd === 'shorturl' || cmd === 'isgd') return { text: `*SHORT URL*\n• Pendek: https://is.gd/gobey1` };
  if (cmd === 'expandurl') return { text: `*EXPAND URL*\n• Tujuan: https://github.com` };
  if (cmd === 'hash') return { text: `*HASH SHA256*\n\`9f86d081884c7d659a2feaa0c55ad015\`` };
  if (cmd === 'uuid') return { text: `*UUID v4*\n\`550e8400-e29b-41d4-a716-446655440000\`` };
  if (cmd === 'waktu') return { text: `*WAKTU (Asia/Tokyo)*\nJumat, 4 Desember 2026 21:20:00` };
  if (cmd === 'warna') return { text: `*INFO WARNA*\nHEX: \`#10B981\` | RGB: \`16, 185, 129\`` };
  if (cmd === 'plat') return { text: `*PLAT NOMOR D*\nBandung, Bandung Barat, Cimahi` };
  if (cmd === 'konversi') return { text: `*KONVERSI SATUAN*\n10 km = *6.2137 mil*` };
  if (cmd === 'cekweb') return { text: `*CEK WEBSITE*\nHTTP 200 OK (118 ms)` };
  if (cmd === 'cekssl') return { text: `*SSL github.com*\nPenerbit: Sectigo | Status: Valid` };
  if (cmd === 'whoisdomain') return { text: `*RDAP github.com*\nStatus: clientTransferProhibited | Aktif` };
  if (cmd === 'barcode') return { text: `[Gambar Barcode Code128 Dikirim: ${arg || '899123456789'}]` };
  if (cmd === 'chart') return { text: `[Gambar Grafik Batang Dikirim]` };
  if (cmd === 'wm') return { text: `[Stiker Watermark Diubah: ${arg || 'GOBEY | Bot'}]` };
  if (cmd === 'smeme') return { text: `[Stiker Meme Dikirim: ${arg || 'Halo | Dunia'}]` };
  if (cmd === 'emojimix') return { text: `[Stiker Emoji Kitchen Dikirim: ${arg || '😂+🔥'}]` };
  if (cmd === 'rvo') return { text: `[Media View Once Berhasil Dibuka]` };
  if (cmd === 'tovn') return { text: `[Voice Note OGG/Opus Dikirim]` };
  if (cmd === 'bass') return { text: `[Voice Note Efek Bass Boost Dikirim]` };
  if (cmd === 'getpp') return { text: `[Foto Profil WhatsApp HD Dikirim]` };
  if (cmd === 'afk') return { text: `💤 Status AFK aktif: ${arg || 'Sedang sibuk'}` };
  if (cmd === 'poll') return { text: `[Polling WhatsApp Dibuat: ${arg || 'Mabar?'}]` };
  if (cmd === 'suit') return { text: `*SUIT*\nKamu: ${arg || 'batu'} | Bot: gunting -> *Kamu Menang*` };
  if (cmd === 'tebakkata') return { text: `*TEBAK KATA*\nAlat untuk melihat benda sangat jauh di langit?` };
  if (cmd === 'mathquiz') return { text: `*KUIS HITUNG CEPAT*\nBerapakah hasil dari *24 + 17*?` };
  if (cmd === 'anime') return { text: `*Frieren: Beyond Journey's End*\nSkor: 9.3 | 28 Episode` };
  if (cmd === 'kripto') return { text: `*KRIPTO (BITCOIN)*\nUSD: $98,400 | IDR: Rp 1.559.000.000` };
  if (cmd === 'steam') return { text: `*STEAM STORE*\nGrand Theft Auto V — Rp 300.750` };
  if (cmd === 'murottal') return { text: `[Audio MP3 Murottal Surah Al-Fatihah Dikirim]` };
  if (cmd === 'hadits') return { text: `*HR. BUKHARI No. 1*\n"Sesungguhnya setiap amal tergantung pada niatnya..."` };
  if (cmd === 'harilibur') return { text: `*HARI LIBUR NASIONAL*\n• 1 Jan — Tahun Baru Masehi\n• 17 Agu — Hari Kemerdekaan RI` };
  if (cmd === 'itunes') return { text: `*ITUNES PREVIEW*\nEvaluasi — Hindia [Audio Preview 30s Dikirim]` };
  if (cmd === 'radio') return { text: `*RADIO ONLINE*\n1. Prambors FM (Indonesia)\n2. RRI Pro 1 Jakarta` };
  if (cmd === 'cekkhodam') return { text: `*KHODAM ${arg || 'Budi'}:* Kipas Angin Maspion Turbo` };

  return { text: `Pesan \`${input}\` diterima. Ketik \`.menu\` untuk melihat semua kategori perintah.` };
}

function simulateAmPaid(isManual) {
  appendMessage('user', 'Sudah bayar QRIS');
  setTimeout(() => {
    appendMessage('bot', isManual
      ? `*PEMBAYARAN LUNAS*\nKirim email pribadimu lalu ketik \`.amlink\` dan \`.amaktif <link>\`.`
      : `*PEMBAYARAN LUNAS*\nAkun AM siap login: \`am.auto912@gobey.id\` (Premium 1 Tahun).`
    );
  }, 220);
}

function sendUserMessage(text) {
  const clean = String(text || '').trim();
  if (!clean) return;
  appendMessage('user', clean);
  const statusEl = document.getElementById('botStatus');
  if (statusEl) statusEl.textContent = 'mengetik...';
  setTimeout(() => {
    const res = generateBotResponse(clean);
    appendMessage('bot', res.text, res.widget || '');
    if (statusEl) statusEl.textContent = 'online';
  }, 180);
}

function handleChatSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('chatInput');
  const val = input.value.trim();
  if (!val) return;
  input.value = '';
  sendUserMessage(val);
}

function runSimFromCard(commandExample) {
  const simEl = document.getElementById('simulasi');
  if (simEl) simEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => sendUserMessage(commandExample), 200);
}

function resetChat() {
  const body = document.getElementById('chatBody');
  if (!body) return;
  body.innerHTML = '';
  appendMessage('bot', `Halo, ini simulasi *GOBEYSTORE Bot*.\nKetik \`.menu\`, \`.katalog\`, \`.antilink on\`, atau klik *Simulasikan* di daftar perintah.`);
}

renderTabs();
renderCommands();
resetChat();
