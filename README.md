# Sistem Pengarsipan Berkas

Project ini menggunakan Next.js App Router, NextAuth, Prisma, dan PostgreSQL.

## Role & Akses (RBAC)

Sistem memakai 2 role:

| Role | Akses |
|---|---|
| `STAFF` | CRUD arsip, soft-delete, restore, export |
| `ADMIN` | Semua akses `STAFF` + kelola user/role + pengaturan sistem |

Semua aksi penting (create/update/delete/restore/export dan perubahan user/role/setting) dicatat ke audit log.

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
    admin/
      users/page.tsx    # Kelola user dan role (ADMIN only)
      settings/page.tsx # Pengaturan sistem (ADMIN only)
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

## Seed User

Gunakan env berikut saat seed:

- `SEED_ADMIN_PASSWORD` (wajib)
- `SEED_ADMIN_USERNAME` (opsional, default `admin`)
- `SEED_STAFF_PASSWORD` (opsional, jika ingin membuat akun staff saat seed)
- `SEED_STAFF_USERNAME` (opsional, default `staff`)

Jika muncul error seperti `The table public.admin_users does not exist`, jalankan ulang urutan ini:

```bash
npx prisma migrate deploy
npx prisma db seed
```
