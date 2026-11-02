# Hurpin

<div align="center">

![GitHub repo size](https://img.shields.io/github/repo-size/rizkaii/hurpin)
![GitHub last commit](https://img.shields.io/github/last-commit/rizkaii/hurpin)
![GitHub issues](https://img.shields.io/github/issues/rizkaii/hurpin)
![GitHub pull requests](https://img.shields.io/github/issues-pr/rizkaii/hurpin)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![Go](https://img.shields.io/badge/Go-1.22+-00ADD8?logo=go&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

</div>

Hurpin adalah platform edukasi membaca interaktif untuk anak usia 4-7 tahun. Aplikasi ini dirancang untuk membantu anak belajar alfabet, pengenalan huruf, bunyi vokal, dan membaca dasar melalui pengalaman yang menyenangkan, visual, dan mudah dipahami.

## Demo

![Hurpin Demo Preview](https://via.placeholder.com/1200x700.png?text=Hurpin+Demo+Preview)

> Gunakan gambar ini sebagai placeholder demo. Untuk versi portfolio atau open source yang lebih rapi, ganti dengan screenshot riil aplikasi dari halaman utama, dashboard orang tua, atau aktivitas belajar anak.

## Overview

Hurpin menggabungkan konsep pembelajaran berbasis game dengan fitur progress tracking untuk orang tua. Setiap aktivitas belajar dapat dilihat, dipantau, dan disimpan sebagai data progres anak secara terstruktur. Dengan arsitektur frontend-backend yang terpisah, aplikasi lebih mudah dikembangkan, di-test, dan di-deploy secara mandiri.

### Goals
- Membantu anak belajar membaca sejak dini dengan cara yang menyenangkan
- Mengurangi kesulitan memahami huruf, bunyi, dan kosakata dasar
- Menyediakan pengalaman belajar yang seragam di berbagai perangkat
- Menyediakan dashboard progres untuk orang tua dan pengajar
- Mempermudah pengembangan dan deployment dengan Docker

## Features

### 1. Learning experience for children
- Aktivitas belajar huruf, vokal, dan kata dasar
- Antarmuka yang ramah anak dan mudah dipahami
- Visual edukasi yang berfokus pada interaksi ringan dan tidak membebani

### 2. Reading and writing exercises
- Latihan menulis huruf sederhana
- Aktivitas tebak huruf dan tebak kata
- Simulasi membangun keterampilan membaca dasar secara bertahap

### 3. Progress tracking
- Progres per anak tersimpan secara terpisah
- Setiap aktivitas dapat mencatat skor atau status penyelesaian
- Kemampuan untuk melihat perkembangan dari waktu ke waktu

### 4. Parent dashboard
- Akses orang tua untuk melihat perkembangan anak
- Data belajar dikelola berdasarkan akun pengguna dan data anak
- Aktivitas lebih mudah ditindaklanjuti untuk pemberian pembelajaran lanjutan

### 5. API-first backend
- Backend dibuat dengan Go dan Fiber
- API siap dipakai untuk frontend, dashboard, atau integrasi masa depan
- Struktur modul dan route dibuat agar organisasi kode lebih teratur

## Architecture

### High-level architecture

Hurpin terdiri dari tiga bagian utama:

1. Frontend (Next.js)
   - Menyediakan UI untuk pengguna dan anak
   - Mengelola halaman belajar, dashboard, dan pengalaman interaktif

2. Backend (Go + Fiber)
   - Menyediakan API REST
   - Mengatur autentikasi, data pengguna, data anak, dan progress

3. Database (PostgreSQL)
   - Menyimpan data user, data anak, progress belajar, dan hasil aktivitas

### Request flow

```text
User / Parent / Child
        |
        v
Frontend (Next.js)
        |
        v
Backend API (Go + Fiber)
        |
        v
PostgreSQL Database
```

### Typical flow
- User mendaftar atau login
- User menambahkan data anak
- Anak memilih aktivitas belajar
- Frontend memanggil backend API
- Backend memvalidasi JWT dan memproses request
- Data progress disimpan ke PostgreSQL
- Frontend menampilkan hasil atau status pembelajaran kembali ke user

## Tech Stack

### Frontend
- Next.js 16
- React
- Tailwind CSS
- TypeScript-ready project structure

### Backend
- Go
- Fiber
- GORM
- PostgreSQL driver
- JWT authentication

### Infrastructure
- Docker
- Docker Compose
- PostgreSQL

## Quick Start

### With Docker

```bash
docker compose up --build
```

After startup:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- Health check: http://localhost:8080/health

> `docker-compose.yml` is intended for development (hot reload, default credentials). For production deployment, refer to the production section below.

## Production Deployment

Use the prepared production compose file:

```bash
cp .env.prod.example .env.prod
# Edit .env.prod and fill required secrets (JWT_SECRET, DB password, domain, etc.)
docker compose -f docker-compose.prod.yml --env-file .env.prod up --build -d
```

Important differences from development:
- Frontend is built with the production Dockerfile and `NEXT_PUBLIC_API_URL` is injected during build
- Backend runs with `APP_ENV=production`
- `JWT_SECRET` must not be default or too short
- `CORS_ALLOWED_ORIGINS` must not be empty or wildcard
- `DB_SSLMODE` must not be disabled in production
- Postgres is not exposed to host; only backend connects to it
- Backend exposes a health endpoint at `/health`

> TLS is not handled here. Put the app behind Caddy, Nginx, Traefik, or a managed load balancer for HTTPS termination.

## Local Development

For more detailed development instructions, see [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

### Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Frontend runs at:
- http://localhost:3000

### Backend

```bash
cd backend
cp .env.example .env
# Make sure PostgreSQL is running on localhost:5432
go run main.go
```

Backend runs at:
- http://localhost:8080

### Database

Create PostgreSQL database:

```bash
createdb hurpin
```

Or run database with Docker:

```bash
docker compose up postgres
```

## Environment Variables

### Frontend
Common values:
- `NEXT_PUBLIC_API_URL`

### Backend
Common values:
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

## Project Structure

```text
├── frontend/                    Next.js frontend
│   ├── public/assets/           Static assets and design assets
│   ├── src/app/                App routes and pages
│   ├── src/components/         Reusable UI components
│   ├── src/config/             Asset mapping and design config
│   └── src/lib/                Utility functions, API client, types
├── backend/                     Go backend
│   ├── handlers/               Request handlers
│   ├── models/                 Database models
│   ├── middleware/              JWT auth and middleware
│   └── routes/                 API route definitions
├── docs/                        Documentation files
│   ├── DEVELOPMENT.md
│   └── ARCHITECTURE.md
├── docker-compose.yml           Development setup
├── docker-compose.prod.yml      Production setup
├── .env.example                 Example backend environment file
├── .env.prod.example            Example production environment file
├── README.md
├── .gitignore
└── LICENSE (if added later)
```

## API Overview

| Method | Endpoint | Function |
|--------|----------|----------|
| POST | /api/v1/auth/register | Register user |
| POST | /api/v1/auth/login | Login user |
| GET | /api/v1/me | Current logged-in user |
| POST | /api/v1/children/ | Add child |
| GET | /api/v1/children/ | List children |
| GET | /api/v1/children/:id | Child detail |
| GET | /api/v1/children/:childId/progress/ | Get child progress |
| PUT | /api/v1/children/:childId/progress/ | Sync progress |
| POST | /api/v1/children/:childId/progress/quiz | Record quiz result |

## Design Assets

For designers and front-end contributors, see:
- `frontend/public/assets/ASSET_GUIDE.md`
- `frontend/src/config/assets.json`

Basic rule:
1. Place new assets inside `frontend/public/assets/`
2. Match the naming and mapping in `assets.json`
3. Restart the dev server after adding new assets

## Documentation

- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) — setup and local development workflow
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — project structure and architecture overview

## Contributing

Contributions are welcome. Suggested workflow:

1. Fork the repository
2. Create a new feature branch
3. Implement your changes
4. Run relevant checks or manual validation
5. Open a pull request with a clear description

## Roadmap

Planned improvements:
- leaderboard and learning competition
- audio narration for letters and words
- richer parent analytics dashboard
- age-based learning modules
- PDF or report export for progress
- additional learning games and quiz modes

## Troubleshooting

### Docker is not starting
- Check that Docker and Docker Compose are installed
- Ensure ports 3000, 8080, and 5432 are not occupied
- Remove old containers if needed

### Frontend cannot connect to API
- Verify `NEXT_PUBLIC_API_URL` is correct
- Ensure backend is running
- Check CORS configuration on the backend

### Database connection failed
- Verify DB environment variables are correct
- Confirm PostgreSQL is active
- Avoid `DB_SSLMODE=disable` in production environments

## License

This project can be published under an appropriate license depending on the team or product decision. Add a `LICENSE` file if you plan to distribute it publicly or open-source it.

---

Hurpin is designed to be a usable, portfolio-friendly project that is easy to understand, easy to develop locally, and ready to scale into a more complete educational platform.

