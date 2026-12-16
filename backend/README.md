# STUDENTPULSE Backend MVP

Minimal Express.js + Prisma + PostgreSQL (Neon) backend foundation for the **STUDENTPULSE** demo MVP.

## Prerequisites

- Node.js 20+ (tested locally with Node 24)
- A Neon PostgreSQL project connection string (`DATABASE_URL`)

## Setup Instructions

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create your local `.env` file (ignored by Git via the root `.gitignore`):
   ```bash
   cp .env.example .env
   ```
   Edit `backend/.env` and replace `DATABASE_URL` with your Neon PostgreSQL connection string (`?sslmode=require`). Never commit `.env` or paste credentials into source code.

3. Generate Prisma Client and run the initial migration against your Neon database:
   ```bash
   npm run prisma:validate
   npm run prisma:generate
   npm run prisma:migrate -- --name init
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```
   Or for standard execution:
   ```bash
   npm start
   ```

## Available Endpoints

- `GET /api/health` — Service uptime and database configuration/connectivity status
- `GET /api/schools` — Lists Schools (`?registration=true` or `?analytics=true`)
- `GET /api/students` — Lists Students (`?schoolId=` or `?caseStudy=true|false`)
- `GET /api/students/:id` — Detailed Student record by `id`, `enrollmentNo`, or `registrationCode`
- `GET /api/competencies` — Lists the 7 competency dimensions ordered by `displayOrder`
- `GET /api/students/:id/assessments` — Chronological semester assessments and 7-dimension results
