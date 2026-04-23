# Sistem Pengarsipan Berkas

Project ini menggunakan Next.js App Router, NextAuth, Prisma, dan PostgreSQL.

## Setup

Isi environment variable di `.env`:

```bash
DATABASE_URL="postgresql://..."
# Opsional (direkomendasikan untuk migrate di managed Postgres):
DIRECT_URL="postgresql://..."
```

Inisialisasi Prisma:

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

Jalankan development server:

```bash
npm run dev
```

## Struktur Folder (Best Practice)

```text
app/
  (auth)/
    login/
      actions.ts        # Server Action untuk login
      page.tsx          # UI halaman login
  (protected)/
    page.tsx            # Redirect ke dashboard (route "/")
    dashboard/
      page.tsx          # Dashboard + daftar arsip (read-only)
  api/auth/[...nextauth]/route.ts
  layout.tsx
  globals.css

lib/
  prisma.ts             # Prisma client singleton

auth.ts                 # Konfigurasi NextAuth utama
auth.config.ts          # Shared auth config untuk auth.ts + middleware
middleware.ts           # Route protection
prisma/
  schema.prisma
  seed.ts
```

Route group `/(auth)` dan `/(protected)` hanya untuk organisasi internal, URL tetap normal (misalnya `/login` dan `/`).
