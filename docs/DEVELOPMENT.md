# Development Guide

This document explains how to run Hurpin locally, set up required environment variables, and troubleshoot common issues during development.

## Requirements

Before starting development, ensure you have the following installed:

- Node.js 18+ or a compatible version
- npm
- Go 1.22+
- PostgreSQL 15+
- Docker and Docker Compose
- Git

## Recommended Setup

The easiest way to start is using Docker Compose:

```bash
docker compose up --build
```

This will run the application stack with the default development configuration.

## Local Development Without Docker

### Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Frontend should run at:
- http://localhost:3000

### Backend

```bash
cd backend
cp .env.example .env
# Make sure PostgreSQL is running on localhost:5432
go run main.go
```

Backend should run at:
- http://localhost:8080

### Database

If PostgreSQL is installed locally:

```bash
createdb hurpin
```

If you want to run only the database via Docker:

```bash
docker compose up postgres
```

## Environment Variables

### Frontend
Create or update `frontend/.env.local` based on the example file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

### Backend
Create or update `backend/.env` based on the example file:

```env
APP_ENV=development
PORT=8080
JWT_SECRET=your_dev_secret_here
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=hurpin
DB_SSLMODE=disable
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

## Production Setup

Use the production compose file as a reference:

```bash
cp .env.prod.example .env.prod
# Fill production secrets and URLs
docker compose -f docker-compose.prod.yml --env-file .env.prod up --build -d
```

Make sure to set a strong `JWT_SECRET` and valid production URLs before deployment.

## Useful Commands

### Frontend

```bash
cd frontend
npm install
npm run dev
npm run build
npm run lint
```

### Backend

```bash
cd backend
go mod tidy
go test ./...
go run main.go
```

## Troubleshooting

### Port already in use
Check whether any of these ports are already occupied:
- 3000
- 8080
- 5432

If needed, stop the conflicting service or change the port in the environment/configuration.

### Backend cannot connect to database
Check the following:
- PostgreSQL is running
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` are correct
- database exists
- backend env file is properly loaded

### Frontend cannot reach backend
Check:
- `NEXT_PUBLIC_API_URL` matches backend URL
- backend is running
- CORS settings allow frontend origin

### Docker startup issues
Run:

```bash
docker compose ps
docker compose logs
```

Then check the failing service logs for configuration or startup errors.

## Contribution Notes

When adding new features:
- keep backend and frontend concerns separated
- update docs when new environment variables are introduced
- validate both local development and production-sensitive config
- write clear commit messages and PR descriptions

## Next Suggested Steps

- Add a real asset library and screenshot collection
- Add API tests for auth and child progress endpoints
- Add frontend unit/integration tests when the app grows
- Add CI/CD checks for linting and builds

