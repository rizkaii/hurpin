# Hurpin - Platform Edukasi Membaca Interaktif

Aplikasi pembelajaran alfabet interaktif untuk anak usia 4-7 tahun. Hurpin dirancang untuk membantu anak belajar membaca dengan cara yang menyenangkan, visual, dan terstruktur melalui aktivitas seperti mengenal huruf, melafalkan bunyi, menebak kata, serta melatih kemampuan menulis dasar.

## Ringkasan Proyek

Hurpin adalah platform edukasi yang menggabungkan pendekatan belajar berbasis game, interaksi visual, dan monitoring progres orang tua. Proyek ini dibuat untuk membantu anak usia dini memahami huruf, bunyi, dan kosakata dengan cara yang lebih natural dan menyenangkan dibanding metode belajar konvensional.

### Tujuan utama
- Membantu anak belajar huruf dan bunyi alfabet
- Meningkatkan kemampuan membaca dasar sejak usia dini
- Menyediakan aktivitas belajar yang interaktif dan ringan
- Menjaga progres belajar per anak secara terstruktur
- Memudahkan orang tua memantau perkembangan belajar anak

## Fitur Utama

- Pembelajaran huruf dan bunyi alfabet secara interaktif
- Aktivitas menulis sederhana untuk melatih motorik dan pengenalan huruf
- Mode permainan seperti tebak huruf, tebak kata, dan latihan vokal
- Progress tracking per anak
- Dashboard orang tua untuk melihat perkembangan belajar
- Autentikasi pengguna dan pemisahan data antar anak
- Setup development dan deployment yang sudah disiapkan dengan Docker

## Stack Teknologi

### Frontend
- Next.js 16
- React
- Tailwind CSS
- TypeScript (jika digunakan sesuai struktur project)

### Backend
- Go
- Fiber
- GORM
- PostgreSQL
- JWT untuk autentikasi

### Infrastruktur
- Docker
- Docker Compose
- PostgreSQL

## Arsitektur Aplikasi

Secara umum, alur aplikasi adalah sebagai berikut:

1. Pengguna mendaftar atau login melalui backend API
2. Data anak dibuat dan dikaitkan dengan akun pengguna
3. Frontend memanggil API untuk menampilkan materi dan aktivitas belajar
4. Hasil aktivitas disimpan ke database
5. Orang tua dapat melihat laporan perkembangan melalui dashboard

## Quick Start (Docker)

```bash
docker compose up --build
```

Setelah berjalan:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- Health check: http://localhost:8080/health

> Catatan: `docker-compose.yml` ditujukan untuk development (hot reload, kredensial default). Untuk deploy ke produksi, lihat bagian [Deployment Produksi](#deployment-produksi) di bawah.

## Deployment Produksi

Gunakan `docker-compose.prod.yml` yang sudah disiapkan:

```bash
cp .env.prod.example .env.prod
# Edit .env.prod, isi semua secret (JWT_SECRET, password DB, domain, dll.)
docker compose -f docker-compose.prod.yml --env-file .env.prod up --build -d
```

Perbedaan utama dari setup development:
- Frontend di-build dengan `Dockerfile` produksi (Next.js standalone), dan `NEXT_PUBLIC_API_URL` di-inject saat build sebagai build arg — ini wajib diset ke URL API publik yang dilihat browser (mis. `https://api.hurpin.id/api/v1`), bukan `localhost`.
- Backend jalan dengan `APP_ENV=production`. Server akan menolak start bila `JWT_SECRET` masih default/pendek, `CORS_ALLOWED_ORIGINS` kosong/wildcard, atau `DB_SSLMODE=disable`.
- Postgres tidak di-expose ke host; hanya backend yang mengaksesnya.
- Backend punya healthcheck ke `/health`.

> File ini tidak menangani TLS. Letakkan di belakang reverse proxy (Caddy/nginx/Traefik) atau load balancer terkelola untuk HTTPS.

## Environment Variables

### Frontend
File contoh:
- `frontend/.env.local.example`

Variabel umum yang biasanya diperlukan:
- `NEXT_PUBLIC_API_URL` → URL base API backend

### Backend
File contoh:
- `backend/.env.example`

Variabel yang biasanya diperlukan:
- `APP_ENV`
- `PORT`
- `JWT_SECRET`
- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `DB_SSLMODE`
- `CORS_ALLOWED_ORIGINS`

### Production
File contoh:
- `.env.prod.example`

Pastikan semua variabel rahasia diisi sebelum deploy production. Jangan gunakan nilai default yang belum diubah.

## Development (tanpa Docker)

### Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Frontend jalan di http://localhost:3000

### Backend

```bash
cd backend
cp .env.example .env
# Pastikan PostgreSQL jalan di localhost:5432
go run main.go
```

Backend jalan di http://localhost:8080

### Database

Buat database PostgreSQL:
```bash
createdb hurpin
```

Atau jalankan PostgreSQL via Docker saja:
```bash
docker compose up postgres
```

## Struktur Project

```text
├── frontend/           Next.js 16 + Tailwind CSS
│   ├── src/app/        Pages (belajar, menulis, tebak, vokal, parent)
│   ├── src/components/ Reusable components
│   ├── src/config/     Asset mapping & theme (untuk designer)
│   └── src/lib/        Utilities, API client, types
├── backend/            Go + Fiber + GORM
│   ├── handlers/       Request handlers
│   ├── models/         Database models
│   ├── middleware/     JWT auth
│   └── routes/         API route definitions
├── docker-compose.yml  One-command setup
├── docker-compose.prod.yml
├── .env.example
├── .env.prod.example
├── README.md
├── .gitignore
└── frontend/public/assets/
```

## Untuk Designer (Asset)

Lihat panduan lengkap di `frontend/public/assets/ASSET_GUIDE.md`.

Intinya:
1. Taruh asset di folder `frontend/public/assets/`
2. Nama file harus sesuai mapping di `frontend/src/config/assets.json`
3. Restart dev server

## API Endpoints

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| POST | /api/v1/auth/register | Register |
| POST | /api/v1/auth/login | Login |
| GET | /api/v1/me | Current user |
| POST | /api/v1/children/ | Tambah anak |
| GET | /api/v1/children/ | List anak |
| GET | /api/v1/children/:id | Detail anak |
| GET | /api/v1/children/:childId/progress/ | Get progress |
| PUT | /api/v1/children/:childId/progress/ | Sync progress |
| POST | /api/v1/children/:childId/progress/quiz | Record quiz |

### Alur API Umum

- Autentikasi menggunakan JWT
- Setelah login, token disimpan di client dan dikirim pada request berikutnya
- Data anak dan progres disimpan berdasarkan user dan child id
- Progress dapat diupdate secara berkala setiap aktivitas selesai

## Flow Penggunaan Aplikasi

1. Orang tua membuat akun dan login
2. Orang tua menambahkan data anak
3. Anak mulai belajar melalui halaman edukasi
4. Setiap aktivitas menyimpan score atau progres
5. Orang tua dapat melihat perkembangan lewat dashboard

## Keamanan dan Produksi

Beberapa poin penting sebelum deploy produksi:

- Pastikan `JWT_SECRET` unik dan panjang cukup
- Jangan mengekspos credential database di repo publik
- Batasi `CORS_ALLOWED_ORIGINS` ke domain yang benar
- Gunakan reverse proxy untuk HTTPS dan TLS termination
- Jalankan aplikasi di lingkungan yang aman dan tidak menampilkan debug detail saat production

## Troubleshooting

### Docker tidak bisa start
- Pastikan Docker dan Docker Compose sudah terinstall
- Cek apakah port 3000, 8080, atau 5432 sudah dipakai oleh proses lain
- Hapus container lama jika diperlukan

### API tidak bisa terhubung dari frontend
- Pastikan `NEXT_PUBLIC_API_URL` sudah benar
- Cek backend berjalan di port yang sesuai
- Pastikan CORS pada backend diatur benar

### Database gagal konek
- Periksa `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- Pastikan PostgreSQL sudah aktif
- Pastikan server backend tidak menggunakan `DB_SSLMODE=disable` saat production

## Kontribusi

Kontribusi sangat diterima. Jika ingin mengembangkan project ini:

1. Fork repository
2. Buat branch baru
3. Implementasikan perubahan
4. Jalankan validasi manual atau test yang relevan
5. Buat pull request dengan deskripsi jelas

## Lisensi

Repositori ini dapat disesuaikan dengan lisensi yang dipilih oleh tim pengembang. Pastikan lisensi yang digunakan sudah sesuai dengan kebutuhan distribusi produk.

## Catatan Tambahan

Proyek ini masih dapat dikembangkan lebih lanjut untuk fitur seperti:
- leaderboard / kompetisi belajar
- audio narration per huruf
- dashboard orang tua yang lebih detail
- modul pembelajaran berdasarkan level usia
- export progress PDF / laporan bulanan

---

Semoga README ini membantu tim lebih mudah memahami tujuan, arsitektur, dan setup proyek Hurpin.
