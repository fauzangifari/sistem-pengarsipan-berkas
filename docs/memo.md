# Codebase Memo — Sistem Pengarsipan Berkas BRI

> **Audience:** future Claude sessions. Read this first; it captures the non-obvious facts and breaking-change quirks that aren't visible from the file tree alone. Always verify against source if a memory cell here looks stale.
>
> **Last refresh covers:** RBAC layer, admin panel (`/admin/users`, `/admin/settings`), audit logging, and configurable system settings — all introduced after migration `20260501191000_add_rbac_tables_and_role`.

---

## 1. Project at a Glance

- **Domain:** internal admin tool for **PT Bank Rakyat Indonesia (BRI)** to archive paid-off loan records ("Arsip Pelunasan").
- **Users:** internal users with two roles — **ADMIN** and **STAFF** (no public-facing pages, no customer self-serve).
- **Core record:** `arsip_lunas` — one row per paid-off account, with a location code pointing to the physical file.
- **Cross-cutting concerns:** capability-based authorization (`lib/authz.ts`), tamper-resistant audit log of every mutating action (`lib/audit-log.ts`), and admin-tunable runtime settings (`lib/system-settings.ts`).
- **Hard rule:** the bank's official name is **PT Bank Rakyat Indonesia (BRI)**. Any other variant in `design.md` or scaffolding is wrong; keep UI copy aligned.

---

## 2. Tech Stack — version-pinned, with gotchas

| Package | Version | What to watch out for |
|---|---|---|
| `next` | `^15.1.7` | App Router. **`params` and `searchParams` are `Promise`s** in pages, layouts, route handlers. `await` them. |
| `react` / `react-dom` | `^19` | Use `useActionState` from `react`. `useFormState` is gone. |
| `next-auth` | `5.0.0-beta.31` | v5 split-config pattern: `auth.config.ts` (edge-safe) + `auth.ts` (full). Session/User/JWT types are augmented in `auth.d.ts` to add `id` and `role`. |
| `@prisma/client` | `^7.7` | Driver-adapter pattern only. Old `prisma.$use` middleware API is gone. |
| `@prisma/adapter-pg` | `^7.8` | Wraps `pg.Pool`; passed via `new PrismaClient({ adapter })`. |
| `@heroui/react` / `@heroui/styles` | `^3.0.3` | Client-only. Always import via `components/heroui-client.tsx` re-export. |
| `tailwindcss` | `^4` | **No `tailwind.config.{js,ts}`.** All theme tokens live inside `@theme inline { ... }` in `app/globals.css`. PostCSS plugin is `@tailwindcss/postcss`. |
| `zod` | `^4.3` | v4 API; uses `z.coerce`, `safeParse().error.flatten().fieldErrors`. |
| `bcryptjs` | `^3.0` | Password hashing for admin login (10 rounds). |
| `framer-motion` | `^12.38` | Used on `/login` for mount animation; not yet adopted elsewhere. |
| `lucide-react` | `^1.8` | Named imports: `import { Save, Trash2, ShieldCheck } from "lucide-react"`. |

**`AGENTS.md` says to read `node_modules/next/dist/docs/` before coding — that path does NOT exist in this install.** Read the actual Next source under `node_modules/next/dist/` if you need to confirm an API shape, or web docs as a fallback.

---

## 3. Directory Map

```
auth.ts                  ← NextAuth main config (Credentials, bcrypt, role propagation)
auth.config.ts           ← edge-safe partial config (used by middleware, gates /dashboard + /admin)
auth.d.ts                ← module augmentation: Session.user.{id, role}, User.{id, role}, JWT.{sub, role}
middleware.ts            ← NextAuth middleware, matcher excludes /api, _next, *.png

app/
  layout.tsx             ← root layout, fonts (Inter, Geist Mono), Providers stub
  providers.tsx          ← STILL A STUB (just renders children)
  globals.css            ← Tailwind 4 entry + @theme tokens (BRI palette)
  (auth)/
    login/page.tsx       ← public login form (framer-motion mount animation)
    login/actions.ts     ← `authenticate` server action
  (protected)/
    layout.tsx           ← calls `requirePageCapability("arsip:read")`; redirects to /login if no session
    page.tsx             ← redirects "/" → "/dashboard"
    dashboard/           ← stats + table (search, date filter, pagination, inline create/edit modals)
    arsip/baru/          ← create form
    arsip/[id]/edit/     ← edit form
    arsip/terhapus/      ← soft-deleted list + single & bulk restore (gated by allowBulkRestore)
    admin/
      users/             ← ADMIN-only: create user, change role, toggle active, reset password
      settings/          ← ADMIN-only: default_per_page, export_enabled, allow_bulk_restore
  api/
    auth/[...nextauth]/  ← NextAuth route handlers
    arsip/               ← GET list, POST create
    arsip/[id]/          ← GET, PATCH, DELETE (soft)
    arsip/[id]/restore/  ← POST restore
    arsip/export/        ← GET CSV download (also blocked when export_enabled=false)

components/
  arsip-form.tsx         ← shared create+edit form (uncontrolled, useActionState)
  nav-client.tsx         ← responsive nav + drawer + sign-out trigger; admin links rendered conditionally on role
  heroui-client.tsx      ← "use client" re-export bridge for HeroUI components

lib/
  prisma.ts              ← singleton client, @prisma/adapter-pg + pg.Pool
  authz.ts               ← Capability union, role matrix, requirePageCapability / requireActionCapability / requireApiCapability
  audit-log.ts           ← writeAuditLog(input) — single insert into AuditLog
  system-settings.ts     ← getSystemSettings() — parse 3 keys with fallbacks
  format-date.ts         ← date formatting helpers
  validations/arsip.ts   ← Zod schemas
  arsip/                 ← one file per operation, named exports

prisma/
  schema.prisma          ← models: ArsipLunas, AdminUser, AuditLog, SystemSetting + enum UserRole
  migrations/
    20260422142647_init/                     ← base tables (ArsipLunas, AdminUser)
    20260423090000_pg_trgm_and_checks/       ← pg_trgm + CHECK + GIN index
    20260501191000_add_rbac_tables_and_role/ ← UserRole enum, AdminUser.role NOT NULL, audit_logs, system_settings
  seed.ts                ← seeds initial admin (and optional staff) user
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
| `role` | enum `UserRole` | `ADMIN` / `STAFF`, default `ADMIN`, NOT NULL (backfilled in `20260501...`) |
| `is_active` | `boolean` | default `true`; only active users can sign in |
| `created_at` / `updated_at` | `timestamptz` | |
| Relations | `audit_logs[]`, `settings_updates[]` | both via `onDelete: SetNull` on the FK side |

> Note: there is **no `email` or `name`** column on `AdminUser`. Session uses `username` as `name`.

### `audit_logs` (model `AuditLog`)
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | `gen_random_uuid()` default |
| `actor_user_id` | `uuid?` | FK → `admin_users.id`, `ON DELETE SET NULL` |
| `action` | `varchar(100)` | indexed; namespace convention `<entity>.<verb>[.<modifier>]` (e.g. `arsip.create`, `users.role.update`, `arsip.restore.bulk`) |
| `entity_type` | `varchar(100)` | indexed; one of `arsip_lunas`, `admin_user`, `system_settings` |
| `entity_id` | `varchar(100)?` | nullable for whole-entity actions (e.g. settings update) |
| `metadata` | `jsonb?` | freeform — see §8 for conventions |
| `created_at` | `timestamptz` | indexed |

### `system_settings` (model `SystemSetting`)
| Column | Type | Notes |
|---|---|---|
| `key` | `varchar(100)` | **PK** — string key, not surrogate id |
| `value` | `text` | always stored as string; numeric/boolean parsing happens in `lib/system-settings.ts` |
| `updated_by_user_id` | `uuid?` | FK → `admin_users.id`, `ON DELETE SET NULL` |
| `updated_at` | `timestamptz` | `@updatedAt` |

### Enum
- `UserRole`: `ADMIN`, `STAFF`. Created idempotently by migration `20260501...` (uses `DO $$ EXCEPTION WHEN duplicate_object` block).

### Indexes worth knowing
- `arsip_lunas_no_rekening_trgm_active_idx` — GIN trigram index, **partial** (`WHERE is_deleted = false`) → fast `ILIKE %xxx%` on active rows.
- B-tree on `nama_nasabah` and `tanggal_pelunasan`.
- B-tree on `audit_logs.{action, entity_type, created_at, actor_user_id}`.
- `pg_trgm` extension is created in migration `20260423090000_pg_trgm_and_checks`.

---

## 5. Data Layer Conventions (`lib/arsip/*` + admin)

- **One operation per file**, file name = function name (kebab → camel).
- All exports are **named**, not default.
- **Soft-delete safety:** every read/update query includes `is_deleted: false` (and `restoreArsip` looks for `is_deleted: true`). `restoreManyArsip` exists for bulk.
- **Single-row mutations use `updateMany`** intentionally (consistent shape, returns `{ count }`, lets you scope by `is_deleted` without a separate read).
- **Custom error class**: `NoRekeningDuplicateError` thrown when Prisma `P2002` fires on the unique `no_rekening`. Defined in `lib/arsip/create-arsip.ts`; check there before redefining.
- **Selective `.select()`** everywhere — never let `password_hash` leak from `AdminUser`.
- **Multi-step writes use `prisma.$transaction([...])`** — see `app/(protected)/admin/settings/actions.ts` upserting three settings rows in one txn. Do the same if you introduce another multi-write flow.
- **Admin user CRUD is inline, not abstracted.** `app/(protected)/admin/users/actions.ts` calls `prisma.adminUser.{create,update}` directly because there's only one consumer; do not create a `lib/users/` directory unless a second consumer appears.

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
                   authorized() callback gates:
                     /  and /dashboard*  → require login
                     /admin*             → require login (role-checked at page level)
                     /login              → bounce to /dashboard if already signed in

auth.ts        ──► full config:
                   - Credentials provider
                   - Zod-validates {username, password.min(6)}
                   - prisma.adminUser.findFirst({ username, is_active: true })
                   - bcrypt.compare(password, user.password_hash)
                   - returns { id, name: username, role } or null
                   - jwt() callback puts user.id → token.sub and user.role → token.role
                   - session() callback puts token.sub → session.user.id, token.role → session.user.role
                                            (defaults role to "STAFF" if missing — defensive)

(protected)/layout.tsx ── await requirePageCapability("arsip:read");
admin/users/page.tsx   ── await requirePageCapability("users:manage");
admin/settings/page.tsx── await requirePageCapability("settings:manage");
```

- **Two layers of protection:** middleware redirects unauthenticated requests, and protected pages re-validate server-side via `requirePageCapability` (also enforces role).
- **Session shape:** `{ user: { id, name, role } }`. No email. Type-safe through `auth.d.ts` augmentation.
- **`authorized()` callback gates by URL, not capability** — capability is enforced one layer deeper at the page/action/API level. So an authenticated STAFF can hit `/admin/users` URL-wise but the page itself will redirect them back to `/dashboard`.

---

## 7. RBAC & Capabilities (`lib/authz.ts`)

### Capability union (`lib/authz.ts:11-21`)

```ts
type Capability =
  | "arsip:read" | "arsip:create" | "arsip:update"
  | "arsip:delete" | "arsip:restore" | "arsip:export"
  | "users:manage" | "roles:manage" | "settings:manage"
  | "audit:read";
```

### Role → Capability matrix (`lib/authz.ts:23-44`)

| Capability | STAFF | ADMIN |
|---|:-:|:-:|
| `arsip:read` | ✅ | ✅ |
| `arsip:create` | ✅ | ✅ |
| `arsip:update` | ✅ | ✅ |
| `arsip:delete` | ✅ | ✅ |
| `arsip:restore` | ✅ | ✅ |
| `arsip:export` | ✅ | ✅ |
| `users:manage` | — | ✅ |
| `roles:manage` | — | ✅ |
| `settings:manage` | — | ✅ |
| `audit:read` | — | ✅ |

> **`audit:read` is declared but not yet consumed by any UI.** There is currently no page that lists audit logs. Add one if a stakeholder asks.

### Three enforcement layers

| Function | Used in | On missing session | On missing capability |
|---|---|---|---|
| `requirePageCapability(c)` | Server Component pages, layouts | `redirect("/login")` | `redirect("/dashboard")` |
| `requireActionCapability(c)` | Server Actions (`"use server"`) | `throw new Error("Unauthorized")` | `throw new Error("Forbidden")` |
| `requireApiCapability(c)` | Route handlers | returns `{ ok:false, response: 401 JSON }` | returns `{ ok:false, response: 403 JSON }` |

All three return a **normalized `AuthSession`** typed with `user.id: string` and `user.role: AppRole` — use this directly instead of re-narrowing.

### Action-layer error handling pattern

`requireActionCapability` **throws**. Two patterns are in use:

- **Form actions** that need to surface errors as field-state instead of crashing wrap with `.catch(() => null)`:
  ```ts
  const session = await requireActionCapability("arsip:create").catch(() => null);
  if (!session) return { errors: { _form: ["Anda tidak memiliki izin..."] } };
  ```
- **Form-less actions** (admin user CRUD in `admin/users/actions.ts`) let it throw — the framework surfaces the error and the form re-renders with the default error UI.

Use the right pattern based on whether the consumer expects a state object back.

### API-layer pattern

`requireApiCapability` returns a discriminated union, so the call site is always:
```ts
const authz = await requireApiCapability("arsip:read");
if (!authz.ok) return authz.response;
// authz.session.user.{id,role} now safely typed
```

---

## 8. Audit Logging (`lib/audit-log.ts`)

### `writeAuditLog(input)` signature

```ts
type AuditInput = {
  actorUserId?: string | null;          // session.user.id, null for system actions
  action: string;                        // namespace: "<entity>.<verb>[.<modifier>]"
  entityType: string;                    // "arsip_lunas" | "admin_user" | "system_settings"
  entityId?: string | null;              // omit for whole-entity events (settings.update)
  metadata?: Prisma.InputJsonValue;      // freeform — see conventions below
};
```

Single insert into `audit_logs` — no transaction, no batching. Failures **do not roll back the main mutation** (audit log is a separate `await` after the business write). If you need atomicity, wrap them in `prisma.$transaction([...])` yourself.

### Action namespaces in use (search: `writeAuditLog\(\s*\{[^}]*action:` to enumerate)

| Action | Where | `entity_type` | `entity_id` | Typical metadata |
|---|---|---|---|---|
| `arsip.create` | `arsip/baru/actions.ts`, `dashboard/actions.ts`, `api/arsip/route.ts` | `arsip_lunas` | new id | `{ no_rekening, source?: "api" }` |
| `arsip.update` | `arsip/[id]/edit/actions.ts`, `dashboard/actions.ts` | `arsip_lunas` | id | `{ no_rekening }` |
| `arsip.soft_delete` | `dashboard/actions.ts` | `arsip_lunas` | id | — |
| `arsip.restore` | `arsip/terhapus/actions.ts` | `arsip_lunas` | id | — |
| `arsip.restore.bulk` | `arsip/terhapus/actions.ts` | `arsip_lunas` | — | `{ restored_count, selected_ids }` |
| `arsip.export` | `api/arsip/export/route.ts` | `arsip_lunas` | — | `{ source: "api", filename }` |
| `users.create` | `admin/users/actions.ts` | `admin_user` | new id | `{ username, role }` |
| `users.role.update` | `admin/users/actions.ts` | `admin_user` | id | `{ username, role }` |
| `users.status.update` | `admin/users/actions.ts` | `admin_user` | id | `{ username, is_active }` |
| `users.password.reset` | `admin/users/actions.ts` | `admin_user` | id | `{ username }` |
| `settings.update` | `admin/settings/actions.ts` | `system_settings` | — | full payload |

### Conventions to follow when adding a new audit-logged action

1. **Namespace consistently**: `<entity>.<verb>` for single events, append `.bulk` for batched operations.
2. **Metadata is a JSON object.** Even single-field metadata uses object form (`{ no_rekening }`) so future fields can be added without schema migration.
3. **Always pass `actorUserId: session.user.id`** when there's a session in scope. Reserve `null` for system/cron actions.
4. **Don't audit reads.** Only mutating actions are logged today.

---

## 9. System Settings (`lib/system-settings.ts`)

### Three keys, all stored as `text` and parsed at read time

| Key | Type | Default | Bounds | Consumer |
|---|---|---|---|---|
| `default_per_page` | int | `10` | clamped to `[5, 100]` | dashboard pagination |
| `export_enabled` | bool | `true` | `"true"` / `"false"` | `/api/arsip/export` returns 403 if `false` |
| `allow_bulk_restore` | bool | `true` | `"true"` / `"false"` | `arsip/terhapus` hides bulk-restore UI; `restoreManyArsipAction` throws if disabled |

### Fallback behavior

`getSystemSettings()` **never throws on missing rows.** It looks up all three keys with `findMany({ where: { key: { in: [...] }}})`, then merges what it finds with `FALLBACK_SETTINGS`. Result: a brand-new database with no `system_settings` rows still works — you'll get `{ defaultPerPage: 10, exportEnabled: true, allowBulkRestore: true }`.

### Update flow (`updateSystemSettingsAction`)

Wraps three `prisma.systemSetting.upsert` calls in a single `prisma.$transaction([...])`, then writes one `settings.update` audit log entry, then **revalidates three paths**:

```ts
revalidatePath("/admin/settings");
revalidatePath("/dashboard");        // perPage default could change
revalidatePath("/arsip/terhapus");   // bulk restore visibility could change
```

Forgetting any of those three leaves stale UI. If you add a new setting that affects a new page, add the `revalidatePath` for it too.

### UI pattern: `settings-form.tsx`

This is the canonical example of the **`useActionState` + transient toast** pattern in this codebase:

```ts
const [state, formAction, isPending] = useActionState<SettingsActionState, FormData>(
  updateSystemSettingsAction, {}
);
useEffect(() => {
  if (!state.success) return;
  setShowToast(true);
  const timer = window.setTimeout(() => setShowToast(false), 2500);
  return () => window.clearTimeout(timer);
}, [state.success]);
```

Reuse this shape if you need success-feedback elsewhere — don't reach for a global toast library.

---

## 10. Server Actions vs API Routes

Both layers exist on purpose:

| | Server Actions (`actions.ts`) | API Routes (`app/api/...`) |
|---|---|---|
| Used by | forms, in-page buttons | external callers, CSV export, REST style |
| Auth | `requireActionCapability(cap)` — throws on fail | `requireApiCapability(cap)` — returns `{ ok, response }` |
| Return shape | `{ errors?, success? }` (or redirect) | `Response.json({ ... }, { status })` |
| Validation | Zod schema → if `!success`, return `error.flatten().fieldErrors` | same Zod schemas, same shape |
| After write | `revalidatePath("/dashboard")` (and any other affected page) | same |
| Audit log | `writeAuditLog({ actorUserId: session.user.id, ... })` | `writeAuditLog({ actorUserId: authz.session.user.id, ..., metadata: { source: "api" } })` |

**Both layers reuse the same Zod schemas in `lib/validations/arsip.ts` — defense in depth.** Admin actions define their own inline Zod (username/password/role) since they're not arsip-shaped.

### Action inventory

| File | Exports | Capability |
|---|---|---|
| `app/(auth)/login/actions.ts` | `authenticate` | (none — public) |
| `app/(protected)/dashboard/actions.ts` | `deleteArsipAction`, `createArsipDashboardAction`, `updateArsipDashboardAction` | `arsip:delete` / `arsip:create` / `arsip:update` |
| `app/(protected)/arsip/baru/actions.ts` | `createArsipAction` | `arsip:create` |
| `app/(protected)/arsip/[id]/edit/actions.ts` | `updateArsipAction` | `arsip:update` |
| `app/(protected)/arsip/terhapus/actions.ts` | `restoreArsipAction`, `restoreManyArsipAction` | `arsip:restore` (+ checks `allowBulkRestore`) |
| `app/(protected)/admin/users/actions.ts` | `createUserAction`, `updateUserRoleAction`, `toggleUserActiveAction`, `resetUserPasswordAction` | `users:manage` / `roles:manage` / `users:manage` / `users:manage` |
| `app/(protected)/admin/settings/actions.ts` | `updateSystemSettingsAction` | `settings:manage` |

Self-deactivation is blocked: `toggleUserActiveAction` throws if the actor is trying to deactivate their own account.

### API endpoint inventory

| Method | Path | Capability | Notes |
|---|---|---|---|
| GET | `/api/arsip` | `arsip:read` | search + date range + pagination via `searchArsipQuerySchema` |
| POST | `/api/arsip` | `arsip:create` | 409 on duplicate `no_rekening`, audit `metadata.source = "api"` |
| GET | `/api/arsip/[id]` | `arsip:read` | read single |
| PATCH | `/api/arsip/[id]` | `arsip:update` | partial update |
| DELETE | `/api/arsip/[id]` | `arsip:delete` | soft-delete |
| POST | `/api/arsip/[id]/restore` | `arsip:restore` | restore from trash |
| GET | `/api/arsip/export` | `arsip:export` | CSV (BOM + `;` separator). Returns 403 if `export_enabled=false`. Filename: `arsip-lunas-YYYYMMDD.csv` |

---

## 11. UI Layer

- **Default = Server Component.** Add `"use client"` only when you need state, hooks, event handlers, or any HeroUI component.
- **HeroUI 3 is client-only.** Never import directly from `@heroui/react` in app code — go through `components/heroui-client.tsx`. Current re-export list:
  - **Buttons / Inputs:** `Button`, `Input`, `TextField`, `Label`, `Chip`, `Badge`
  - **Layout:** `Card`, `CardContent`, `CardHeader`, `CardFooter`, `Skeleton`, `Tooltip`
  - **Tables:** `Table`, `TableHeader`, `TableColumn`, `TableBody`, `TableRow`, `TableCell`, `TableContent`, `TableScrollContainer`, `Pagination`
  - **Avatars:** `Avatar`, `AvatarFallback`, `AvatarImage`
  - **Drawer (mobile nav):** `Drawer`, `DrawerRoot`, `DrawerBackdrop`, `DrawerContent`, `DrawerDialog`, `DrawerHeader`, `DrawerBody`, `DrawerFooter`
  - **Modal:** `Modal`, `ModalRoot`, `ModalBackdrop`, `ModalContainer`, `ModalDialog`, `ModalHeader`, `ModalHeading`, `ModalBody`, `ModalFooter`, `useOverlayState`

  Add to `heroui-client.tsx` if you need a new component.
- **Forms wire via `useActionState`** (React 19). Pattern:
  ```tsx
  const [state, formAction, isPending] = useActionState(action, {});
  ```
- **Admin pages don't use HeroUI for the table.** `/admin/users` uses raw `<table>` markup with Tailwind — intentional, simpler than wrapping form-per-row in HeroUI table cells. Don't refactor without a reason.
- **Admin nav links** are conditionally rendered in `components/nav-client.tsx` based on `session.user.role === "ADMIN"`. STAFF will never see them.
- **Tailwind 4 theme tokens** live in `app/globals.css`. BRI palette: primary `#00529C` (blue, `--primary-500`), accent `#F37021` (orange, `--accent-500`), neutrals are slate-based. Use `text-primary-500`, `bg-accent-500`, etc. — Tailwind picks them up from `@theme inline`.
- **`app/providers.tsx` is currently a stub** that just renders children. If you need `SessionProvider`, `HeroUIProvider`, theme provider, or React Query, wire them here. Don't sprinkle providers across pages.
- **Icons:** `lucide-react`, named imports only. `ShieldCheck` is the brand icon, used in nav and login.
- **Fonts:** `Inter` (`--font-inter`) and `Geist_Mono` (`--font-geist-mono`) loaded in `app/layout.tsx`, exposed as CSS variables.

---

## 12. Next.js 15 Gotchas

These are the ones most likely to trip you up — Claude's training data predates most of them:

1. **`params` and `searchParams` are Promises.**
   ```ts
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

3. **`revalidatePath` API is unchanged**, but remember to revalidate **every** affected route. Restore must hit both `/arsip/terhapus` and `/dashboard` because the dashboard stats include counts. Settings updates must hit three paths (see §9).

4. **`force-dynamic`** is set on the dashboard, trash, and `/admin/users` pages so stats and lists are always fresh:
   ```ts
   export const dynamic = "force-dynamic";
   ```
   Keep this on any page that depends on user mutations.

5. **Server Actions can be inline functions** in server components, not just module-level exports. Pattern used in `(protected)/layout.tsx` for the sign-out action passed to `NavClient`.

---

## 13. Validation

### Arsip schemas (`lib/validations/arsip.ts`)
- `noRekeningSchema` — `z.string().regex(/^[0-9]{1,30}$/, ...)`. Mirror of the DB CHECK constraint.
- `createArsipSchema` — full required object. `tanggal_pelunasan: z.coerce.date(...)`. `keterangan` is `.max(5000).optional().nullable()`.
- `updateArsipSchema = createArsipSchema.partial().omit({})` — PATCH semantics, all fields optional.
- `searchArsipQuerySchema` — `{ q?, dari?, sampai?, page=1, perPage=10 (max 100) }`. All numeric/date fields use `z.coerce`.
- Inferred types are exported: `CreateArsipInput`, `UpdateArsipInput`, `SearchArsipQuery`. Use these in `lib/arsip/*` and route handlers.
- Standard error pattern: `parsed.error.flatten().fieldErrors` (or `.issues[0]?.message` for single-error throw paths).

### Inline schemas (`app/(protected)/admin/*/actions.ts`)
Admin actions don't reuse arsip schemas — they declare their own at the top of the action file:
- `createUserSchema` — `{ username (3–50), password (6–200), role: "ADMIN"|"STAFF" }`
- `updateRoleSchema`, `toggleActiveSchema`, `resetPasswordSchema` — UUID-keyed
- `updateSettingsSchema` — `{ defaultPerPage: int 5–100, exportEnabled, allowBulkRestore }`

If a schema becomes a second consumer, **promote it to `lib/validations/`** at that point — don't speculatively centralize.

---

## 14. Common Tasks — cheat sheet

**Add a new field to `ArsipLunas`:**
1. Edit `prisma/schema.prisma`.
2. `npx prisma migrate dev --name <change>`.
3. Update `lib/validations/arsip.ts` (both `createArsipSchema` and any search schema).
4. Update `lib/arsip/create-arsip.ts` and `update-arsip.ts` (the `data: { ... }` block).
5. Update `components/arsip-form.tsx` (form input).
6. Update list/detail pages and the CSV export (`lib/arsip/export-arsip-csv.ts`) if relevant.

**Add a new capability:**
1. Add the literal to the `Capability` union in `lib/authz.ts:11-21`.
2. Add it to one or both role sets in `roleCapabilities` (`lib/authz.ts:23-44`).
3. Call `requirePageCapability` / `requireActionCapability` / `requireApiCapability` at the new gate.
4. **There is no DB migration needed** — capabilities are code-only; only roles are persisted.

**Add a new system setting:**
1. Extend `SystemSettings` type and `FALLBACK_SETTINGS` in `lib/system-settings.ts`.
2. Add a parser (mirror `parseBoolean` / `parsePerPage` style) and include the new key in the `findMany`'s `in: [...]` and the return object.
3. Add a `prisma.systemSetting.upsert` for the new key inside the transaction in `app/(protected)/admin/settings/actions.ts`.
4. Add the form input to `app/(protected)/admin/settings/settings-form.tsx`.
5. Add a `revalidatePath` for any new consumer page.
6. Audit: include the new field in the `metadata` object passed to `writeAuditLog`.

**Add an audit-logged action:**
- Compose `requireActionCapability(cap)` → business write → `writeAuditLog({ actorUserId: session.user.id, action: "<entity>.<verb>", entityType, entityId, metadata })` → `revalidatePath`. See `app/(protected)/dashboard/actions.ts` for the canonical shape.

**New protected page:**
- Drop a `page.tsx` under `app/(protected)/<route>/`. Auth is handled by the group layout (`requirePageCapability("arsip:read")`). For role-restricted pages, add another `requirePageCapability(<cap>)` at the top of the page itself (see `admin/users/page.tsx:13`).

**New API endpoint:**
- Create `app/api/<path>/route.ts`. First lines of every handler:
  ```ts
  const authz = await requireApiCapability("arsip:read");
  if (!authz.ok) return authz.response;
  ```
- Reuse Zod schemas from `lib/validations/`.
- Remember `params: Promise<...>` if you have a dynamic segment.
- Audit the action with `writeAuditLog({ ..., metadata: { source: "api" } })`.

**Run / build:**
- `npm run dev`
- `npm run build`
- `npm run lint`
- `npx prisma migrate dev` — apply pending migrations + regenerate client
- `npx prisma db seed` — runs `tsx prisma/seed.ts`

---

## 15. Things to Re-Verify Before Trusting This Memo

This memo is a snapshot — verify these before relying on them:

- **`app/providers.tsx`** — was a stub at the time of writing. If it now has real providers (SessionProvider, HeroUIProvider), update accordingly.
- **`framer-motion`** usage — currently confirmed only on the login page. If usage spreads, list the conventions here.
- **Migrations** — latest is `20260501191000_add_rbac_tables_and_role`. Newer migrations may add columns/indexes/constraints not reflected in §4.
- **`audit:read` capability has no UI consumer** as of writing. If an audit-log viewer page has been added, document its location and the pagination/filter shape.
- **HeroUI export list** — `components/heroui-client.tsx` is the source of truth; new components may have been added.
- **Seed script** (`prisma/seed.ts`) — confirm whether it now seeds default `system_settings` rows. If not, the fallback path in `lib/system-settings.ts` is what's keeping a fresh DB working.
- **Zod version** — currently 4.x. The `flatten().fieldErrors` pattern assumes this. If bumped to 5.x, the API may change.

---

## Source-of-truth files (read these when in doubt)

- Schema: `prisma/schema.prisma` and `prisma/migrations/*/migration.sql`
- Auth: `auth.ts`, `auth.config.ts`, `auth.d.ts`, `middleware.ts`
- Authorization: `lib/authz.ts` (capabilities + guards)
- Audit log: `lib/audit-log.ts`
- System settings: `lib/system-settings.ts`
- Data layer: `lib/prisma.ts`, `lib/arsip/*.ts`
- Validation: `lib/validations/arsip.ts` (+ inline schemas in admin actions)
- UI bridge: `components/heroui-client.tsx`
- Theme: `app/globals.css`
- Project rules: `AGENTS.md`, `CLAUDE.md` (the latter just `@AGENTS.md`)
