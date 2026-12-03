# TahanKuy — Katalog Koleksi Pribadi & Anti-Impulse Wishlist

Aplikasi web full-stack berestetika **Soft 3D Claymorphism** untuk mendata koleksi barang yang sudah dimiliki (mencegah pembelian dobel) sekaligus mengerem belanja impulsif lewat mekanisme masa tunggu (*cooling-off timer*).

## Tech Stack
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Lucide React (`strokeWidth={2.5}`), Framer Motion.
- **Backend & Database:** **Neon Serverless PostgreSQL** (`@neondatabase/serverless`) + Next.js Route Handlers + Autentikasi mandiri (scrypt password hash & HTTP-only signed cookie).
- **Optimasi Gambar:** Kompresi sisi klien via HTML5 Canvas (`< 300KB` WebP/JPEG) yang tersimpan langsung tanpa butuh layanan storage tambahan.

## Fitur Utama
- **Koleksi Saya (`owned`)**: Pencarian cepat, filter kategori berbentuk clay pills, lokasi penyimpanan, perhitungan **Cost-per-Use** otomatis, serta tombol cepat **"+1 Dipakai"** dengan *optimistic UI* & animasi membal.
- **Masa Tunggu / Anti-Impulse Wishlist (`wishlist`)**:
  - Kunci waktu (*cooling-off timer*) `3 / 7 / 14 / 30 Hari` atau otomatis berdasarkan harga.
  - Konversi harga real-time ke **Jam Kerja** berdasarkan `hourly_rate`.
  - **Duplicate & Overlap Warning**: Panel peringatan *Warm Peach Clay* otomatis saat kategori yang dipilih sudah memiliki barang di koleksi.
  - Tombol **"Jadi Beli"** terkunci selama masa tunggu, sedangkan **"Batal Beli (Selamatkan Uang)"** selalu aktif kapan saja.
- **Evaluasi & Uang Terselamatkan (`saved_money`)**:
  - Kartu metrik utama *Mint Clay* menampilkan total uang terselamatkan dan waktu kerja yang dihemat.
  - **Kuburan Wishlist**, **Top 3 Best Value** (Cost-per-Use terendah), dan **Kandidat Declutter** (dimiliki `> 90 hari` dengan pemakaian `0–1x`).
- **Mode Demo Lokal**: Langsung dapat diuji coba tanpa konfigurasi awal lengkap dengan data *seed* realistis di `localStorage`.

## Menghubungkan ke Neon PostgreSQL
1. Buat proyek gratis di [Neon Console](https://console.neon.tech).
2. Salin **Connection String** (PostgreSQL) dari tombol **Connect**.
3. Buat file `.env.local` dari `.env.local.example`:
   ```env
   DATABASE_URL=postgresql://neondb_owner:password@ep-xxxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   AUTH_SECRET=string-acak-rahasia-minimal-32-karakter
   ```
4. *(Opsional)* Jalankan isi [`schema.sql`](./schema.sql) di Neon SQL Editor — atau biarkan aplikasi membuatnya otomatis saat pertama kali terhubung!
5. Jalankan `npm run dev`, buka `http://localhost:3000`, klik ikon profil di header, lalu pilih **Daftar Baru / Masuk** untuk mulai menyimpan ke Neon.
