# LokalMap

## Menjalankan website dan server lokal

Buka dua terminal di folder project:

1. `npm run server` — menjalankan API akun di port 3001.
2. `npm run dev` — menjalankan website; buka URL Vite yang ditampilkan (biasanya `http://localhost:5173`).

Backend membuat akun contoh hanya di lingkungan development:

- Username: `demo_user`
- Kata sandi: `LokalMap123`

Akun baru yang dibuat lewat formulir juga tersimpan di `data/users.json`. File ini diabaikan Git. Kata sandi di-hash memakai `scrypt`; sesi disimpan dalam cookie `HttpOnly`.

## Build dan hosting

Jalankan `npm run build`, lalu jalankan server Node dengan `npm start` dan `NODE_ENV=production`. Server menyajikan `dist/` dan API pada origin yang sama. Hosting harus mendukung proses Node serta penyimpanan file persisten untuk `data/users.json`.

### Deploy ke Render

`render.yaml` menyiapkan web service Node dan persistent disk untuk data akun. Hubungkan repository proyek ke Render lalu buat Blueprint dari file tersebut. Service dan disk persisten Render berbayar; periksa biaya yang ditampilkan Render sebelum membuat resource.

Di produksi akun demo development tidak dibuat. Setelah deploy, daftar melalui formulir untuk membuat akun. Jangan gunakan GitHub Pages saja karena tidak dapat menjalankan backend ini.
