# Memo Perubahan

## 2026-07-08

### Fitur baru: Halaman Audit Log (`/admin/audit`, khusus ADMIN)
- Menyelesaikan fitur audit yang pondasinya sudah ada (tabel `audit_logs`, capability `audit:read`, dan `writeAuditLog`) — sebelumnya belum ada UI.
- Tabel read-only dengan **cari** (aksi/entitas/ID), **filter jenis aksi** (dropdown dari `getDistinctAuditActions`), **filter rentang tanggal**, dan **pagination** — meniru pola `components/arsip-table.tsx`.
- File: `lib/validations/audit.ts`, `lib/audit/get-audit-logs.ts`, `lib/audit/action-labels.ts` (label Indonesia + warna badge per aksi), `app/(protected)/admin/audit/{page,audit-table}.tsx`.
- Menu **"Log Aktivitas"** ditambahkan ke grup ADMINISTRATOR di `nav-client.tsx` (hanya tampil untuk ADMIN; STAFF diarahkan ke `/dashboard`).

### Fitur baru: Laporan & Analitik (`/laporan`, semua user login)
- Halaman analitik dengan **filter periode** (rentang tanggal) dan tombol **Cetak / Simpan PDF** (via `window.print()` + CSS cetak di `globals.css`; sidebar & tombol disembunyikan saat print). Tanpa dependensi baru.
- Konten: 4 kartu KPI (total, lokasi unik, rata-rata/bulan, rentang bulan), grafik **Tren Pelunasan** (area) + **Arsip per Lokasi** (bar, top 10), dan tabel rincian lokasi.
- File: `lib/arsip/report-stats.ts` (`getReportSummary`, `getArchivesByLocation`, `getMonthlyPelunasanStats` — semua difilter periode atas `tanggal_pelunasan`), `components/report-charts.tsx`, `app/(protected)/laporan/{page,report-toolbar}.tsx`.
- Menu **"Laporan"** ditambahkan ke grup UTAMA di `nav-client.tsx`.
- Catatan: tidak ada migrasi Prisma baru — kedua fitur memakai skema yang sudah ada.

## 2026-05-02

### Perbaikan sebelumnya (admin + settings)
- Menambahkan validasi password frontend pada halaman **Kelola User** (`minLength`, `maxLength`, dan pesan bantu input).
- Menyinkronkan **System Settings** ke frontend:
  - `default_per_page` dipakai sebagai default pagination dashboard.
  - `export_enabled` mengontrol status tombol ekspor di dashboard.
  - `allow_bulk_restore` mengontrol fitur restore massal di halaman arsip terhapus.
- Menambahkan fitur **restore massal** (pilih banyak + restore terpilih) di arsip terhapus.
- Menambahkan revalidasi route setelah update settings: `/admin/settings`, `/dashboard`, `/arsip/terhapus`.

### Update terbaru
- Menambahkan **toast sukses** saat simpan pengaturan di halaman **Admin Settings**.
  - Action settings diubah ke pola `useActionState` agar bisa mengembalikan status sukses/gagal ke UI.
  - Menambahkan komponen client `settings-form.tsx` untuk menampilkan toast: `Pengaturan berhasil disimpan.`
  - Menampilkan pesan error form saat validasi/otorisasi gagal.
