"use client";

import { 
  Button, 
  TextField, 
  Input, 
  Tooltip, 
  ModalRoot, 
  ModalBackdrop, 
  ModalContainer, 
  ModalDialog, 
  ModalHeader, 
  ModalHeading, 
  ModalBody, 
  ModalFooter,
  useOverlayState 
} from "@/components/heroui-client";
import { useRouter, usePathname } from "next/navigation";
import { useActionState, useCallback, useTransition, useState, useRef, useEffect } from "react";
import {
  Search,
  Download,
  Pencil,
  Trash2,
  Filter,
  PlusCircle,
  ChevronRight,
  ChevronLeft,
  X,
  Loader2,
  Save,
} from "lucide-react";
import { formatTanggalPanjang } from "@/lib/format-date";
import { deleteArsipAction, updateArsipDashboardAction, createArsipDashboardAction, type UpdateDashboardState, type CreateDashboardState } from "@/app/(protected)/dashboard/actions";
import type { SearchArsipQuery } from "@/lib/validations/arsip";

interface Arsip {
  id: string;
  nama_nasabah: string;
  no_rekening: string;
  tanggal_pelunasan: Date;
  kode_lokasi_berkas: string;
  keterangan: string | null;
}

interface ArsipTableProps {
  arsipList: Arsip[];
  total: number;
  page: number;
  perPage: number;
  isExportEnabled: boolean;
  query: Partial<SearchArsipQuery>;
}

type ModalState = ReturnType<typeof useOverlayState>;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function toInputDate(d?: Date | string | null): string {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(d) : d;
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

const fieldCls =
  "w-full h-10 bg-neutral-50 border border-neutral-200 rounded-md px-3 text-sm text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition disabled:opacity-50";

// ─── Edit Modal ───────────────────────────────────────────────────────────────

function EditArsipModal({
  arsip,
  state,
}: {
  arsip: Arsip;
  state: ModalState;
}) {
  const router = useRouter();
  const action = updateArsipDashboardAction.bind(null, arsip.id);
  const [formState, formAction, isPending] = useActionState<UpdateDashboardState, FormData>(
    action,
    {},
  );

  useEffect(() => {
    if (formState.success) {
      state.close();
      router.refresh();
    }
  }, [formState.success]);

  return (
    <ModalRoot state={state}>
      <ModalBackdrop isDismissable={!isPending}>
        <ModalContainer size="md">
        <ModalDialog className="bg-white rounded-xl border border-neutral-200 shadow-sm">
          {/* Header */}
          <ModalHeader className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
            <ModalHeading className="text-base font-semibold text-neutral-900">
              Edit Arsip
            </ModalHeading>
            <button
              onClick={() => state.close()}
              disabled={isPending}
              className="h-8 w-8 flex items-center justify-center rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors disabled:opacity-40"
            >
              <X size={16} />
            </button>
          </ModalHeader>

          {/* Body */}
          <ModalBody className="px-6 py-5">
            <form id="edit-arsip-form" action={formAction} className="space-y-4">
              {formState.errors?._form && (
                <div className="rounded-md bg-danger/5 border border-danger-soft-hover px-4 py-3 text-sm text-danger">
                  {formState.errors._form.join(", ")}
                </div>
              )}

              {/* Nama Nasabah */}
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-neutral-600">
                  Nama nasabah <span className="text-danger">*</span>
                </label>
                <TextField name="nama_nasabah" defaultValue={arsip.nama_nasabah}>
                  <Input
                    placeholder="Nama lengkap nasabah"
                    className={fieldCls}
                    disabled={isPending}
                  />
                </TextField>
                {formState.errors?.nama_nasabah && (
                  <p className="text-xs text-danger">{formState.errors.nama_nasabah[0]}</p>
                )}
              </div>

              {/* No Rekening */}
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-neutral-600">
                  No. rekening <span className="text-danger">*</span>
                </label>
                <TextField name="no_rekening" defaultValue={arsip.no_rekening}>
                  <Input
                    placeholder="Angka saja, maks. 30 digit"
                    className={`${fieldCls} font-mono`}
                    inputMode="numeric"
                    maxLength={30}
                    disabled={isPending}
                  />
                </TextField>
                {formState.errors?.no_rekening && (
                  <p className="text-xs text-danger">{formState.errors.no_rekening[0]}</p>
                )}
              </div>

              {/* Tanggal Pelunasan */}
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-neutral-600">
                  Tanggal pelunasan <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  name="tanggal_pelunasan"
                  defaultValue={toInputDate(arsip.tanggal_pelunasan)}
                  className={fieldCls}
                  disabled={isPending}
                  required
                />
                {formState.errors?.tanggal_pelunasan && (
                  <p className="text-xs text-danger">{formState.errors.tanggal_pelunasan[0]}</p>
                )}
              </div>

              {/* Kode Lokasi */}
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-neutral-600">
                  Kode lokasi berkas <span className="text-danger">*</span>
                </label>
                <TextField name="kode_lokasi_berkas" defaultValue={arsip.kode_lokasi_berkas}>
                  <Input
                    placeholder="Contoh: RAK-A1-BOX-03"
                    className={fieldCls}
                    disabled={isPending}
                  />
                </TextField>
                {formState.errors?.kode_lokasi_berkas && (
                  <p className="text-xs text-danger">{formState.errors.kode_lokasi_berkas[0]}</p>
                )}
              </div>

              {/* Keterangan */}
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-neutral-600">
                  Keterangan{" "}
                  <span className="text-neutral-400 font-normal">(opsional)</span>
                </label>
                <textarea
                  name="keterangan"
                  defaultValue={arsip.keterangan ?? ""}
                  placeholder="Catatan tambahan..."
                  rows={3}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-md px-3 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition resize-none disabled:opacity-50"
                  disabled={isPending}
                />
                {formState.errors?.keterangan && (
                  <p className="text-xs text-danger">{formState.errors.keterangan[0]}</p>
                )}
              </div>
            </form>
          </ModalBody>

          {/* Footer */}
          <ModalFooter className="flex justify-end gap-2 px-6 py-4 border-t border-neutral-200">
            <button
              onClick={() => state.close()}
              disabled={isPending}
              className="font-medium text-sm bg-white border border-neutral-200 text-neutral-900 rounded-md px-4 h-10 hover:bg-neutral-50 transition-colors disabled:opacity-40"
            >
              Batal
            </button>
            <button
              form="edit-arsip-form"
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 font-medium text-sm bg-primary-500 text-white rounded-md px-5 h-10 hover:bg-primary-600 transition-colors disabled:opacity-60"
            >
              {isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Simpan
            </button>
          </ModalFooter>
        </ModalDialog>
        </ModalContainer>
      </ModalBackdrop>
    </ModalRoot>
  );
}

// ─── Create Modal ─────────────────────────────────────────────────────────────

function CreateArsipModal({ state }: { state: ModalState }) {
  const router = useRouter();
  const [formState, formAction, isPending] = useActionState<CreateDashboardState, FormData>(
    createArsipDashboardAction,
    {},
  );

  useEffect(() => {
    if (formState.success) {
      state.close();
      router.refresh();
    }
  }, [formState.success]);

  return (
    <ModalRoot state={state}>
      <ModalBackdrop isDismissable={!isPending}>
        <ModalContainer size="md">
          <ModalDialog className="bg-white rounded-xl border border-neutral-200 shadow-sm">
            {/* Header */}
            <ModalHeader className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <ModalHeading className="text-base font-semibold text-neutral-900">
                Tambah Arsip
              </ModalHeading>
              <button
                onClick={() => state.close()}
                disabled={isPending}
                className="h-8 w-8 flex items-center justify-center rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors disabled:opacity-40"
              >
                <X size={16} />
              </button>
            </ModalHeader>

            {/* Body */}
            <ModalBody className="px-6 py-5">
              <form id="create-arsip-form" action={formAction} className="space-y-4">
                {formState.errors?._form && (
                  <div className="rounded-md bg-danger/5 border border-danger-soft-hover px-4 py-3 text-sm text-danger">
                    {formState.errors._form.join(", ")}
                  </div>
                )}

                {/* Nama Nasabah */}
                <div className="space-y-1">
                  <label className="block text-[13px] font-medium text-neutral-600">
                    Nama nasabah <span className="text-danger">*</span>
                  </label>
                  <TextField name="nama_nasabah">
                    <Input
                      placeholder="Nama lengkap nasabah"
                      className={fieldCls}
                      disabled={isPending}
                    />
                  </TextField>
                  {formState.errors?.nama_nasabah && (
                    <p className="text-xs text-danger">{formState.errors.nama_nasabah[0]}</p>
                  )}
                </div>

                {/* No Rekening */}
                <div className="space-y-1">
                  <label className="block text-[13px] font-medium text-neutral-600">
                    No. rekening <span className="text-danger">*</span>
                  </label>
                  <TextField name="no_rekening">
                    <Input
                      placeholder="Angka saja, maks. 30 digit"
                      className={`${fieldCls} font-mono`}
                      inputMode="numeric"
                      maxLength={30}
                      disabled={isPending}
                    />
                  </TextField>
                  {formState.errors?.no_rekening && (
                    <p className="text-xs text-danger">{formState.errors.no_rekening[0]}</p>
                  )}
                </div>

                {/* Tanggal Pelunasan */}
                <div className="space-y-1">
                  <label className="block text-[13px] font-medium text-neutral-600">
                    Tanggal pelunasan <span className="text-danger">*</span>
                  </label>
                  <input
                    type="date"
                    name="tanggal_pelunasan"
                    className={fieldCls}
                    disabled={isPending}
                    required
                  />
                  {formState.errors?.tanggal_pelunasan && (
                    <p className="text-xs text-danger">{formState.errors.tanggal_pelunasan[0]}</p>
                  )}
                </div>

                {/* Kode Lokasi */}
                <div className="space-y-1">
                  <label className="block text-[13px] font-medium text-neutral-600">
                    Kode lokasi berkas <span className="text-danger">*</span>
                  </label>
                  <TextField name="kode_lokasi_berkas">
                    <Input
                      placeholder="Contoh: RAK-A1-BOX-03"
                      className={fieldCls}
                      disabled={isPending}
                    />
                  </TextField>
                  {formState.errors?.kode_lokasi_berkas && (
                    <p className="text-xs text-danger">{formState.errors.kode_lokasi_berkas[0]}</p>
                  )}
                </div>

                {/* Keterangan */}
                <div className="space-y-1">
                  <label className="block text-[13px] font-medium text-neutral-600">
                    Keterangan{" "}
                    <span className="text-neutral-400 font-normal">(opsional)</span>
                  </label>
                  <textarea
                    name="keterangan"
                    placeholder="Catatan tambahan..."
                    rows={3}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-md px-3 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition resize-none disabled:opacity-50"
                    disabled={isPending}
                  />
                  {formState.errors?.keterangan && (
                    <p className="text-xs text-danger">{formState.errors.keterangan[0]}</p>
                  )}
                </div>
              </form>
            </ModalBody>

            {/* Footer */}
            <ModalFooter className="flex justify-end gap-2 px-6 py-4 border-t border-neutral-200">
              <button
                onClick={() => state.close()}
                disabled={isPending}
                className="font-medium text-sm bg-white border border-neutral-200 text-neutral-900 rounded-md px-4 h-10 hover:bg-neutral-50 transition-colors disabled:opacity-40"
              >
                Batal
              </button>
            <button
                form="create-arsip-form"
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 font-medium text-sm bg-primary-500 text-white rounded-md px-5 h-10 hover:bg-primary-600 transition-colors disabled:opacity-60"
              >
                {isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                Simpan
              </button>
            </ModalFooter>
          </ModalDialog>
        </ModalContainer>
      </ModalBackdrop>
    </ModalRoot>
  );
}

// ─── Delete Modal ─────────────────────────────────────────────────────────────

function DeleteArsipModal({
  arsip,
  state,
  onConfirm,
  isPending,
}: {
  arsip: Arsip;
  state: ModalState;
  onConfirm: () => void;
  isPending: boolean;
}) {
  return (
    <ModalRoot state={state}>
      <ModalBackdrop isDismissable={!isPending}>
        <ModalContainer size="sm">
          <ModalDialog className="bg-white rounded-xl border border-neutral-200 shadow-sm">
            <ModalBody className="px-6 pt-6 pb-4">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="h-12 w-12 rounded-full bg-danger/10 flex items-center justify-center">
                  <Trash2 size={22} className="text-danger" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-neutral-900">Hapus arsip?</h3>
                  <p className="text-sm text-neutral-500 mt-1">
                    Arsip{" "}
                    <span className="font-medium text-neutral-700">{arsip.nama_nasabah}</span>{" "}
                    akan dipindahkan ke Arsip Terhapus dan bisa dipulihkan kembali.
                  </p>
                </div>
              </div>
            </ModalBody>
            <ModalFooter className="flex justify-center gap-2 px-6 pb-6">
              <button
                onClick={() => state.close()}
                disabled={isPending}
                className="font-medium text-sm bg-white border border-neutral-200 text-neutral-900 rounded-md px-5 h-10 hover:bg-neutral-50 transition-colors disabled:opacity-40 flex-1"
              >
                Batal
              </button>
              <button
                onClick={onConfirm}
                disabled={isPending}
                className="inline-flex items-center justify-center gap-2 font-medium text-sm bg-danger text-white rounded-md px-5 h-10 hover:bg-danger/90 transition-colors disabled:opacity-60 flex-1"
              >
                {isPending ? <Loader2 size={15} className="animate-spin" /> : null}
                Hapus
              </button>
            </ModalFooter>
          </ModalDialog>
        </ModalContainer>
      </ModalBackdrop>
    </ModalRoot>
  );
}

// ─── Main Table ───────────────────────────────────────────────────────────────

export default function ArsipTable({
  arsipList,
  total,
  page,
  perPage,
  isExportEnabled,
  query,
}: ArsipTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(query.q ?? "");
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [showFilter, setShowFilter] = useState(false);
  const [filterDari, setFilterDari] = useState(
    query.dari ? new Date(query.dari).toISOString().slice(0, 10) : "",
  );
  const [filterSampai, setFilterSampai] = useState(
    query.sampai ? new Date(query.sampai).toISOString().slice(0, 10) : "",
  );

  const [editingArsip, setEditingArsip] = useState<Arsip | null>(null);
  const [deletingArsip, setDeletingArsip] = useState<Arsip | null>(null);
  const createModalState = useOverlayState();
  const editModalState = useOverlayState();
  const deleteModalState = useOverlayState();

  const pages = Math.ceil(total / perPage);
  const hasActiveFilter = !!(query.dari || query.sampai);

  const buildUrl = useCallback(
    (patch: Partial<SearchArsipQuery>) => {
      const params = new URLSearchParams();
      const merged = { ...query, ...patch };
      if (merged.q) params.set("q", merged.q);
      if (merged.dari) params.set("dari", merged.dari.toISOString().slice(0, 10));
      if (merged.sampai) params.set("sampai", merged.sampai.toISOString().slice(0, 10));
      if (merged.page && merged.page > 1) params.set("page", String(merged.page));
      const qs = params.toString();
      return `${pathname}${qs ? `?${qs}` : ""}`;
    },
    [query, pathname],
  );

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      startTransition(() => {
        router.push(buildUrl({ q: value || undefined, page: 1 }));
      });
    }, 400);
  };

  const handleApplyFilter = () => {
    startTransition(() => {
      router.push(
        buildUrl({
          dari: filterDari ? new Date(filterDari) : undefined,
          sampai: filterSampai ? new Date(filterSampai) : undefined,
          page: 1,
        }),
      );
    });
  };

  const handleClearFilter = () => {
    setFilterDari("");
    setFilterSampai("");
    startTransition(() => {
      router.push(buildUrl({ dari: undefined, sampai: undefined, page: 1 }));
    });
  };

  const goToPage = (p: number) => {
    startTransition(() => {
      router.push(buildUrl({ page: p }));
    });
  };

  const handleEditClick = (arsip: Arsip) => {
    setEditingArsip(arsip);
    editModalState.open();
  };

  const handleDeleteClick = (arsip: Arsip) => {
    setDeletingArsip(arsip);
    deleteModalState.open();
  };

  const handleConfirmDelete = () => {
    if (!deletingArsip) return;
    startTransition(async () => {
      await deleteArsipAction(deletingArsip.id);
      deleteModalState.close();
    });
  };

  return (
    <>
      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        {/* Toolbar */}
        <div className="px-4 py-3 border-b border-neutral-200 flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
          <div className="w-full sm:max-w-xs md:max-w-sm">
            <TextField value={searchValue} onChange={handleSearchChange} aria-label="Cari arsip">
              <div className="relative">
                <Input
                  placeholder="Cari nasabah atau nomor rekening..."
                  className="w-full bg-neutral-50 hover:bg-neutral-100 transition-colors rounded-md h-10 pl-10 pr-3 border border-neutral-200 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 outline-none text-sm text-neutral-900"
                />
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
                  size={15}
                />
              </div>
            </TextField>
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              onPress={() => createModalState.open()}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 font-medium text-sm bg-primary-500 text-white rounded-md px-4 h-10 hover:bg-primary-600 transition-colors whitespace-nowrap"
            >
              <PlusCircle size={15} />
              Tambah Arsip
            </Button>
            <Button
              onPress={() => setShowFilter(!showFilter)}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 font-medium text-sm rounded-md px-4 h-10 border transition-colors whitespace-nowrap ${
                showFilter || hasActiveFilter
                  ? "bg-primary-50 border-primary-200 text-primary-700"
                  : "bg-white border-neutral-200 text-neutral-900 hover:bg-neutral-50"
              }`}
            >
              <Filter size={15} />
              Filter
              {hasActiveFilter && (
                <span className="h-1.5 w-1.5 rounded-full bg-primary-500 shrink-0" />
              )}
            </Button>
            {isExportEnabled ? (
              <a
                href="/api/arsip/export"
                download
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 font-medium text-sm bg-accent-500 text-white rounded-md px-4 h-10 hover:bg-accent-600 transition-colors whitespace-nowrap shadow-sm shadow-accent-500/20"
              >
                <Download size={15} />
                Ekspor
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 font-medium text-sm bg-neutral-200 text-neutral-500 rounded-md px-4 h-10 cursor-not-allowed whitespace-nowrap"
                title="Ekspor dinonaktifkan oleh admin"
              >
                <Download size={15} />
                Ekspor Nonaktif
              </button>
            )}
          </div>
        </div>

        {/* Filter Panel */}
        {showFilter && (
          <div className="px-4 py-3 border-b border-neutral-200 bg-neutral-50/60">
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <div className="flex flex-col gap-1">
                <span className="text-[13px] font-medium text-neutral-600">Dari tanggal</span>
                <input
                  type="date"
                  value={filterDari}
                  onChange={(e) => setFilterDari(e.target.value)}
                  className="w-full sm:w-44 bg-white rounded-md h-10 px-3 border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm text-neutral-700"
                />
              </div>
              <div className="hidden sm:flex items-center pb-2.5 text-neutral-300">
                <ChevronRight size={15} />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[13px] font-medium text-neutral-600">Sampai tanggal</span>
                <input
                  type="date"
                  value={filterSampai}
                  onChange={(e) => setFilterSampai(e.target.value)}
                  className="w-full sm:w-44 bg-white rounded-md h-10 px-3 border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm text-neutral-700"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onPress={handleClearFilter}
                  className="font-medium text-sm bg-white border border-neutral-200 text-neutral-900 rounded-md px-4 h-10 hover:bg-neutral-50 transition-colors"
                >
                  Reset
                </Button>
                <Button
                  onPress={handleApplyFilter}
                  className="font-medium text-sm bg-primary-500 text-white rounded-md px-5 h-10 hover:bg-primary-600 transition-colors"
                >
                  Terapkan
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Table */}
        <div
          className={`overflow-x-auto transition-opacity ${isPending ? "opacity-50 pointer-events-none" : ""}`}
        >
          <table className="w-full min-w-full">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 whitespace-nowrap">
                  Nama Nasabah
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-600 whitespace-nowrap">
                  No. Rekening
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-600 whitespace-nowrap">
                  Tanggal Pelunasan
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-600 whitespace-nowrap">
                  Lokasi
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-neutral-600 whitespace-nowrap">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {arsipList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-neutral-400 text-sm">
                    Tidak ada arsip ditemukan.
                  </td>
                </tr>
              ) : (
                arsipList.map((arsip) => (
                  <tr
                    key={arsip.id}
                    className="group border-b border-neutral-100 last:border-none hover:bg-primary-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-neutral-900 text-sm whitespace-nowrap">
                          {arsip.nama_nasabah}
                        </span>
                        {arsip.keterangan && (
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <span className="text-[11px] font-medium px-1.5 py-0.5 bg-neutral-100/80 text-neutral-600 rounded border border-neutral-200/60 italic truncate max-w-70" title={arsip.keterangan}>
                              {arsip.keterangan}
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="font-mono text-xs font-medium text-neutral-700 bg-neutral-100 px-2.5 py-1 rounded-md whitespace-nowrap">
                        {arsip.no_rekening}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center text-sm text-neutral-600 whitespace-nowrap">
                      {formatTanggalPanjang(arsip.tanggal_pelunasan)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center px-2.5 h-6 bg-primary-50 text-primary-600 text-xs font-medium rounded">
                        {arsip.kode_lokasi_berkas}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1 transition-opacity">
                        <Tooltip>
                          <button
                            onClick={() => handleEditClick(arsip)}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-primary-500 text-white shadow-md shadow-primary-500/20 hover:bg-primary-600 transition-all active:scale-90"
                          >
                            <Pencil size={14} strokeWidth={2.5} />
                          </button>
                          <Tooltip.Content>Edit</Tooltip.Content>
                        </Tooltip>
                        <Tooltip>
                          <button
                            onClick={() => handleDeleteClick(arsip)}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-danger text-white shadow-md shadow-danger-soft-hover hover:bg-danger/90 transition-all active:scale-90"
                          >
                            <Trash2 size={14} strokeWidth={2.5} />
                          </button>
                          <Tooltip.Content>Hapus</Tooltip.Content>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="bg-neutral-50 border-t border-neutral-200 px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-neutral-400">
            Menampilkan{" "}
            <span className="font-medium text-neutral-700">{arsipList.length}</span> dari{" "}
            <span className="font-medium text-neutral-700">{total}</span> arsip
          </p>
          {pages > 1 && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1 || isPending}
                className="h-8 w-8 flex items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-500 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={15} />
              </button>
              {Array.from({ length: pages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1)
                .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                  if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("...");
                  acc.push(p);
                  return acc;
                }, [])
                .map((item, idx) =>
                  item === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-1 text-neutral-400 text-sm">…</span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => goToPage(item as number)}
                      disabled={isPending}
                      className={`h-8 w-8 rounded-md text-sm font-medium border transition-colors ${
                        item === page
                          ? "bg-primary-500 text-white border-primary-500"
                          : "bg-white border-neutral-200 text-neutral-600 hover:border-primary-400 hover:text-primary-600"
                      }`}
                    >
                      {item}
                    </button>
                  ),
                )}
              <button
                onClick={() => goToPage(page + 1)}
                disabled={page >= pages || isPending}
                className="h-8 w-8 flex items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-500 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateArsipModal state={createModalState} />
      {editingArsip && (
        <EditArsipModal key={editingArsip.id} arsip={editingArsip} state={editModalState} />
      )}
      {deletingArsip && (
        <DeleteArsipModal
          key={deletingArsip.id}
          arsip={deletingArsip}
          state={deleteModalState}
          onConfirm={handleConfirmDelete}
          isPending={isPending}
        />
      )}
    </>
  );
}
