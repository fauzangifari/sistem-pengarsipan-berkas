# Codebase Memo — Sistem Pengarsipan Berkas BRI

> **Audience:** future Claude sessions. Read this first; it captures the non-obvious facts and breaking-change quirks that aren't visible from the file tree alone. Always verify against source if a memory cell here looks stale.

---

## 1. Project at a Glance

- **Domain:** internal admin tool for **PT Bank Rakyat Indonesia (BRI)** to archive paid-off loan records ("Arsip Pelunasan").
- **Users:** admins only — no public-facing pages, no customer self-serve. Single role, no permission matrix.
- **Core record:** `arsip_lunas` — one row per paid-off account, with location code pointing to the physical file.
- **Hard rule:** the bank's official name is **PT Bank Rakyat Indonesia (BRI)**. Any other variant in `design.md` or scaffolding is wrong; keep UI copy aligned.

---

## 2. Tech Stack — version-pinned, with gotchas

| Package | Version | What to watch out for |
|---|---|---|
| `next` | `^15.1.7` | App Router. **`params` and `searchParams` are `Promise`s** in pages, layouts, route handlers. `await` them. |
| `react` / `react-dom` | `^19` | Use `useActionState` from `react`. `useFormState` is gone. |
| `next-auth` | `5.0.0-beta.31` | v5 split-config pattern: `auth.config.ts` (edge-safe) + `auth.ts` (full). |
| `@prisma/client` | `^7.7` | Driver-adapter pattern only. Old `prisma.$use` middleware API is gone. |
| `@prisma/adapter-pg` | `^7.8` | Wraps `pg.Pool`; passed via `new PrismaClient({ adapter })`. |
| `@heroui/react` / `@heroui/styles` | `^3.0.3` | Client-only. Always import via `components/heroui-client.tsx` re-export. |
| `tailwindcss` | `^4` | **No `tailwind.config.{js,ts}`.** All theme tokens live inside `@theme inline { ... }` in `app/globals.css`. PostCSS plugin is `@tailwindcss/postcss`. |
| `zod` | `^4.3` | v4 API; uses `z.coerce`, `safeParse().error.flatten().fieldErrors`. |
| `bcryptjs` | `^3.0` | Password hashing for admin login. |
| `framer-motion` | `^12.38` | Declared, not yet used in any source file. |
| `lucide-react` | `^1.8` | Named imports: `import { Save, Trash2 } from "lucide-react"`. |

**`AGENTS.md` says to read `node_modules/next/dist/docs/` before coding — that path does NOT exist in this install.** Read the actual Next source under `node_modules/next/dist/` if you need to confirm an API shape, or web docs as a fallback.

---

## 3. Directory Map

```
auth.ts                  ← NextAuth main config (Credentials provider, bcrypt verify)
auth.config.ts           ← edge-safe partial config (used by middleware)
middleware.ts            ← NextAuth middleware, matcher excludes /api, _next, *.png

app/
  layout.tsx             ← root layout, fonts (Inter, Geist Mono), Providers
  providers.tsx          ← currently a STUB (just renders children)
  globals.css            ← Tailwind 4 entry + @theme tokens (BRI palette)
  (auth)/
    login/page.tsx       ← public login form
    login/actions.ts     ← `authenticate` server action
  (protected)/
    layout.tsx           ← calls `auth()`; redirects to /login if no session
    page.tsx             ← redirects "/" → "/dashboard"
    dashboard/           ← stats + table (search, date filter, pagination)
    arsip/baru/          ← create form
    arsip/[id]/edit/     ← edit form
    arsip/terhapus/      ← soft-deleted list + restore button
  api/
    auth/[...nextauth]/  ← NextAuth route handlers
    arsip/               ← GET list, POST create
    arsip/[id]/          ← GET, PATCH, DELETE (soft)
    arsip/[id]/restore/  ← POST restore
    arsip/export/        ← GET CSV download

components/
  arsip-form.tsx         ← shared create+edit form (uncontrolled, useActionState)
  nav-client.tsx         ← responsive nav + drawer + sign-out trigger
  heroui-client.tsx      ← "use client" re-export bridge for HeroUI components

lib/
  prisma.ts              ← singleton client, @prisma/adapter-pg + pg.Pool
  format-date.ts         ← date formatting helpers
  validations/arsip.ts   ← Zod schemas
  arsip/                 ← one file per operation, named exports

prisma/
  schema.prisma          ← models: ArsipLunas, AdminUser
  migrations/
    20260422142647_init/                      ← base tables
    20260423090000_pg_trgm_and_checks/        ← pg_trgm + CHECK + GIN index
  seed.ts                ← seeds initial admin user
```

---

## 4. Domain Model (`prisma/schema.prisma`)

### `arsip_lunas` (model `ArsipLunas`)
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | `gen_random_uuid()` default |
| `nama_nasabah` | `varchar(150)` | indexed |
| `no_rekening` | `varchar(30)` | **UNIQUE**, **CHECK `~ '^[0-9]{1,30}$'`** (numeric only) |
| `tanggal_pelunasan` | `date` | indexed |
| `kode_lokasi_berkas` | `varchar(100)` | physical filing location |
| `keterangan` | `text` | nullable |
| `is_deleted` | `boolean` | default `false` — soft-delete flag |
| `created_at` / `updated_at` | `timestamptz` | `@default(now())` / `@updatedAt` |

### `admin_users` (model `AdminUser`)
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | `gen_random_uuid()` default |
| `username` | `varchar(50)` | UNIQUE |
| `password_hash` | `text` | bcrypt, 10 rounds |
| `is_active` | `boolean` | default `true`; only active users can sign in |
| `created_at` / `updated_at` | `timestamptz` | |

> Note: there is **no `email` or `name`** column on `AdminUser`. Session uses `username` as `name`.

### Indexes worth knowing
- `arsip_lunas_no_rekening_trgm_active_idx` — GIN trigram index, **partial** (`WHERE is_deleted = false`) → fast `ILIKE %xxx%` on active rows.
- B-tree on `nama_nasabah` and `tanggal_pelunasan`.
- `pg_trgm` extension is created in migration `20260423090000_pg_trgm_and_checks`.

---

## 5. Data Layer Conventions (`lib/arsip/*`)

- **One operation per file**, file name = function name (kebab → camel).
- All exports are **named**, not default.
- **Soft-delete safety:** every read/update query includes `is_deleted: false` (and `restoreArsip` looks for `is_deleted: true`).
- **Single-row mutations use `updateMany`** intentionally (consistent shape, returns `{ count }`, lets you scope by `is_deleted` without a separate read).
- **Custom error class**: `NoRekeningDuplicateError` thrown when Prisma `P2002` fires on the unique `no_rekening`. Defined in `lib/arsip/create-arsip.ts`; check there before redefining.
- **Selective `.select()`** everywhere — never let `password_hash` leak from `AdminUser`.
- **No `prisma.$transaction(...)` in use.** If you introduce multi-step writes, wrap them.

### `lib/prisma.ts`
- Singleton via `globalThis.prisma` (dev hot-reload safe).
- Throws on missing `DATABASE_URL` at import time.
- Built with `new PrismaClient({ adapter: new PrismaPg(new Pool({ connectionString })) })` — Prisma 7 driver-adapter pattern. Don't downgrade to classic Prisma config.

---

## 6. Auth Flow

```
middleware.ts ─┐
auth.config.ts ┴─► NextAuth(authConfig).auth   (edge-safe, no DB/bcrypt imports)
                   matcher: /((?!api|_next/static|_next/image|.*\.png$).*)

auth.ts        ──► full config:
                   - Credentials provider
                   - Zod-validates {username, password.min(6)}
                   - prisma.adminUser.findUnique({ username, is_active: true })
                   - bcrypt.compare(password, user.password_hash)
                   - returns { id, name: username } or null

(protected)/layout.tsx ── await auth(); if (!session) redirect("/login")
```

- **Two layers of protection:** middleware redirects unauthenticated requests, and the protected layout double-checks server-side.
- **`authorized()` callback** in `auth.config.ts` gates `/dashboard` and `/`, and bounces logged-in users away from `/login`.
- Session shape: `{ user: { id, name } }`. No roles, no email, no extra claims.

---

## 7. Server Actions vs API Routes

Both layers exist on purpose:

| | Server Actions (`actions.ts`) | API Routes (`app/api/...`) |
|---|---|---|
| Used by | forms, in-page buttons | external callers, CSV export, REST style |
| Return shape | `{ errors?: { field: string[] }, success?: boolean }` (or redirect) | `Response.json({ ... }, { status })` |
| Auth | session inherited (page is already guarded) | **must** call `await auth()` and return 401 if missing |
| Validation | Zod schema → if `!success`, return `error.flatten().fieldErrors` | same Zod schemas, same shape |
| After write | `revalidatePath("/dashboard")` (and any other affected page, e.g. `/arsip/terhapus`) | same |

**Both layers reuse the same Zod schemas in `lib/validations/arsip.ts` — defense in depth.**

### Action inventory
- `app/(auth)/login/actions.ts` → `authenticate`
- `app/(protected)/dashboard/actions.ts` → `deleteArsipAction`, `updateArsipDashboardAction`
- `app/(protected)/arsip/baru/actions.ts` → `createArsipAction`
- `app/(protected)/arsip/[id]/edit/actions.ts` → `updateArsipAction`
- `app/(protected)/arsip/terhapus/actions.ts` → `restoreArsipAction`

### API endpoint inventory
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/arsip` | list (search + date range + pagination) |
| POST | `/api/arsip` | create — 409 on duplicate `no_rekening` |
| GET | `/api/arsip/[id]` | read single |
| PATCH | `/api/arsip/[id]` | partial update |
| DELETE | `/api/arsip/[id]` | soft-delete |
| POST | `/api/arsip/[id]/restore` | restore from trash |
| GET | `/api/arsip/export` | CSV download (BOM + `;` separator, RFC 4180 quoting) |

---

## 8. UI Layer

- **Default = Server Component.** Add `"use client"` only when you need state, hooks, event handlers, or any HeroUI component.
- **HeroUI 3 is client-only.** Never import directly from `@heroui/react` in app code — go through `components/heroui-client.tsx`. That file is the canonical re-export list (Button, Card*, Skeleton, Tooltip, Input, TextField, Label, Table*, Pagination, Chip, Avatar*, Badge, Drawer*, Modal*). Add to it if you need a new component.
- **Forms wire via `useActionState`** (React 19). Pattern:
  ```tsx
  const [state, formAction, isPending] = useActionState(action, {});
  ```
- **Tailwind 4 theme tokens** live in `app/globals.css`. BRI palette: primary `#00529C` (blue, `--primary-500`), accent `#F37021` (orange, `--accent-500`), neutrals are slate-based. Use `text-primary-500`, `bg-accent-500`, etc. — Tailwind picks them up from `@theme inline`.
- **`app/providers.tsx` is currently a stub** that just renders children. If you need `SessionProvider`, `HeroUIProvider`, theme provider, or React Query, wire them here. Don't sprinkle providers across pages.
- **Icons:** `lucide-react`, named imports only.
- **Fonts:** `Inter` (`--font-inter`) and `Geist_Mono` (`--font-geist-mono`) loaded in `app/layout.tsx`, exposed as CSS variables.

---

## 9. Next.js 15 Gotchas

These are the ones most likely to trip you up — Claude's training data predates most of them:

1. **`params` and `searchParams` are Promises.**
   ```ts
   // page.tsx
   export default async function Page({ params, searchParams }: {
     params: Promise<{ id: string }>;
     searchParams: Promise<Record<string, string | string[] | undefined>>;
   }) {
     const { id } = await params;
     const sp = await searchParams;
   }
   ```
   Same for route handlers in `app/api/.../[id]/route.ts`.

2. **`useFormState` is removed.** Use `useActionState` from `react` (not `react-dom`).

3. **`revalidatePath` API is unchanged**, but remember to revalidate **every** affected route. Restore must hit both `/arsip/terhapus` and `/dashboard` because the dashboard stats include counts.

4. **`force-dynamic`** is set on the dashboard and trash pages so stats and lists are always fresh:
   ```ts
   export const dynamic = "force-dynamic";
   ```
   Keep this on any page that depends on user mutations.

5. **Server Actions can be inline functions** in server components, not just module-level exports. Pattern used in `(protected)/layout.tsx` for the sign-out action passed to `NavClient`.

---

## 10. Validation (`lib/validations/arsip.ts`)

- `noRekeningSchema` — `z.string().regex(/^[0-9]{1,30}$/, ...)`. Mirror of the DB CHECK constraint.
- `createArsipSchema` — full required object. `tanggal_pelunasan: z.coerce.date(...)`. `keterangan` is `.max(5000).optional().nullable()`.
- `updateArsipSchema = createArsipSchema.partial().omit({})` — PATCH semantics, all fields optional.
- `searchArsipQuerySchema` — `{ q?, dari?, sampai?, page=1, perPage=10 (max 100) }`. All numeric/date fields use `z.coerce`.
- Inferred types are exported: `CreateArsipInput`, `UpdateArsipInput`, `SearchArsipQuery`. Use these in `lib/arsip/*` and route handlers.
- Standard error pattern: `parsed.error.flatten().fieldErrors`.

---

## 11. Common Tasks — cheat sheet

**Add a new field to `ArsipLunas`:**
1. Edit `prisma/schema.prisma`.
2. `npx prisma migrate dev --name <change>`.
3. Update `lib/validations/arsip.ts` (both `createArsipSchema` and any search schema).
4. Update `lib/arsip/create-arsip.ts` and `update-arsip.ts` (the `data: { ... }` block).
5. Update `components/arsip-form.tsx` (form input).
6. Update list/detail pages and the CSV export (`lib/arsip/export-arsip-csv.ts`) if relevant.

**New protected page:**
- Drop a `page.tsx` under `app/(protected)/<route>/`. Auth is handled by the group layout — no per-page check needed.

**New API endpoint:**
- Create `app/api/<path>/route.ts`. First line of every handler:
  ```ts
  const session = await auth();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  ```
- Reuse Zod schemas from `lib/validations/`.
- Remember `params: Promise<...>` if you have a dynamic segment.

**Run / build:**
- `npm run dev`
- `npm run build`
- `npm run lint`
- `npx prisma migrate dev` — apply pending migrations + regenerate client
- `npx prisma db seed` — runs `tsx prisma/seed.ts`

---

## 12. Things to Re-Verify Before Trusting This Memo

This memo is a snapshot — verify these before relying on them:

- **`app/providers.tsx`** — was a stub at the time of writing. If it now has real providers (SessionProvider, HeroUIProvider), update accordingly.
- **`framer-motion`** — declared in `package.json` but not used in any source file when this memo was written. Check `git log --all -p -- '*.tsx' | grep -i motion` before assuming.
- **Migrations** — latest is `20260423090000_pg_trgm_and_checks`. Newer migrations may add columns/indexes/constraints not reflected in §4.
- **HeroUI export list** — `components/heroui-client.tsx` is the source of truth; new components may have been added.
- **Zod version** — currently 4.x. The `flatten().fieldErrors` pattern assumes this. If bumped to 5.x, the API may change.

---

## Source-of-truth files (read these when in doubt)

- Schema: `prisma/schema.prisma` and `prisma/migrations/*/migration.sql`
- Auth: `auth.ts`, `auth.config.ts`, `middleware.ts`
- Data layer: `lib/prisma.ts`, `lib/arsip/*.ts`
- Validation: `lib/validations/arsip.ts`
- UI bridge: `components/heroui-client.tsx`
- Theme: `app/globals.css`
- Project rules: `AGENTS.md`, `CLAUDE.md` (the latter just `@AGENTS.md`)
