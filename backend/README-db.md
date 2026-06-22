# TCC Manager - Database Setup

## Prerequisites

- Node.js 20+
- PostgreSQL 14+

## Setup

1. Copy `.env.example` to `.env` and adjust credentials.
2. Install dependencies:

```bash
npm install
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Apply migrations:

```bash
npm run prisma:migrate
```

5. Optional: inspect database

```bash
npm run prisma:studio
```

## Docker (PostgreSQL)

1. Ensure Docker Desktop is running.
2. Start PostgreSQL container:

```bash
docker compose up -d
```

3. Check container health:

```bash
docker compose ps
```

4. Apply Prisma migrations:

```bash
npm run prisma:migrate
```

5. Stop container when needed:

```bash
docker compose down
```

6. Stop and remove volume (reset database):

```bash
docker compose down -v
```

### Common issue on Windows

If you get an error mentioning `//./pipe/dockerDesktopLinuxEngine`, Docker daemon is not running. Open Docker Desktop and wait until it shows as running, then execute `docker compose up -d` again.

## Main files

- `prisma/schema.prisma`
- `prisma/migrations/20260620_init/migration.sql`

## Notes

- The SQL migration includes triggers to maintain `updated_at`.
- The SQL migration enforces advisor-student ownership for `meetings` and `tasks`.
