# Hurpin - Platform Edukasi Membaca Interaktif

Aplikasi pembelajaran alfabet interaktif untuk anak usia 4-7 tahun.

## Quick Start (Docker)

```bash
docker compose up --build
```

Setelah jalan:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- Health check: http://localhost:8080/health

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

```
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
└── docker-compose.yml  One-command setup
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
