# Attendance Payroll Platform

Platform attendance dan payroll berbasis web dengan arsitektur terpisah antara frontend dan backend. Repository ini saat ini berisi fondasi autentikasi, role/permission, policy group, dan struktur organisasi untuk kebutuhan admin internal.

## Stack

- Frontend: React 19, TypeScript, Vite, React Router, TanStack Query
- Backend: NestJS 11, TypeScript, Prisma
- Database: PostgreSQL
- Supporting services: Redis, MinIO

## Struktur Project

```text
attendance-payroll-platform/
|- apps/
|  |- api/    # NestJS API + Prisma
|  |- web/    # React + Vite admin app
|- docs/      # dokumentasi tambahan
|- storage/   # data lokal/runtime
|- docker-compose.yml
```

## Fitur Yang Sudah Ada

- Login, refresh token, forgot password, reset password
- JWT auth dengan cookie-based refresh token
- RBAC berbasis role dan permission
- Manajemen user untuk admin
- Manajemen policy group
- Manajemen organisasi: branch, department, team, position
- Swagger API docs
- Seed data awal untuk administrator

## Prasyarat

- Node.js 20+
- npm
- Docker Desktop

## Quick Start

1. Install dependency backend.

```bash
cd apps/api
npm install
```

2. Install dependency frontend.

```bash
cd apps/web
npm install
```

3. Siapkan file environment.

```bash
copy .env.example .env
copy apps\api\.env.example apps\api\.env
copy apps\web\.env.example apps\web\.env
```

4. Jalankan service pendukung.

```bash
docker compose up -d
```

5. Generate Prisma client, migrate database, lalu seed data.

```bash
cd apps/api
npm run db:generate
npm run db:migrate
npm run db:seed
```

6. Jalankan backend.

```bash
cd apps/api
npm run start:dev
```

7. Jalankan frontend.

```bash
cd apps/web
npm run dev
```

## URL Lokal

- Web app: `http://localhost:5173`
- API base: `http://localhost:3000/api`
- Swagger docs: `http://localhost:3000/docs`
- Health check: `http://localhost:3000/api/health`
- MinIO API: `http://localhost:9000`
- MinIO Console: `http://localhost:9001`

## Akun Seed Default

- Email: `admin@example.com`
- Password: mengikuti nilai `SEED_ADMIN_PASSWORD` di `apps/api/.env`
- Default contoh di env example: `Admin123!`

## Environment Files

File yang aman untuk di-commit:

- `.env.example`
- `apps/api/.env.example`
- `apps/web/.env.example`

File yang tidak boleh di-commit:

- `.env`
- `apps/api/.env`
- `apps/web/.env`

## Script Penting

### Backend

```bash
cd apps/api
npm run start:dev
npm run build
npm run lint
npm run test
npm run db:generate
npm run db:migrate
npm run db:seed
```

### Frontend

```bash
cd apps/web
npm run dev
npm run build
npm run lint
```

## Upload Ke GitHub

Repository ini sekarang bisa disiapkan dengan flow Git standar:

```bash
git init
git branch -M main
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/USERNAME/attendance-payroll-platform.git
git push -u origin main
```

Kalau repository GitHub-nya sudah ada, ganti `USERNAME` dengan akun GitHub kamu dan pastikan remote URL sesuai.

## Catatan

- `docker-compose.yml` sudah memakai variable environment agar credential lokal tidak hardcoded di repository.
- `apps/api/.env.example` memakai nama env `JWT_ACCESS_EXPIRES_IN`, sesuai yang dipakai source code backend.
- Folder `node_modules`, build output, cache, dan file env lokal sudah diabaikan oleh `.gitignore`.
