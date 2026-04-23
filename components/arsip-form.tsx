"use client";

import { useActionState } from "react";
import { Button, Input, TextField, Label } from "@/components/heroui-client";
import { Save, Loader2 } from "lucide-react";

export type ArsipFormState = {
  errors?: {
    nama_nasabah?: string[];
    no_rekening?: string[];
    tanggal_pelunasan?: string[];
    kode_lokasi_berkas?: string[];
    keterangan?: string[];
    _form?: string[];
  };
};

type ArsipFormAction = (
  prevState: ArsipFormState,
  formData: FormData,
) => Promise<ArsipFormState>;

interface ArsipFormProps {
  action: ArsipFormAction;
  initialData?: {
    nama_nasabah?: string;
    no_rekening?: string;
    tanggal_pelunasan?: Date | string;
    kode_lokasi_berkas?: string;
    keterangan?: string | null;
  };
  submitLabel?: string;
}

function toInputDate(d?: Date | string | null): string {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(d) : d;
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function ArsipForm({ action, initialData, submitLabel = "Simpan" }: ArsipFormProps) {
  const [state, formAction, isPending] = useActionState<ArsipFormState, FormData>(action, {});

  const fieldClass =
    "w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl h-11 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-bri-blue/40 transition";

  return (
    <form action={formAction} className="space-y-5">
      {state.errors?._form && (
        <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 text-sm text-red-700 dark:text-red-300">
          {state.errors._form.join(", ")}
        </div>
      )}

      {/* Nama Nasabah */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Nama Nasabah <span className="text-red-500">*</span>
        </label>
        <TextField name="nama_nasabah" defaultValue={initialData?.nama_nasabah ?? ""}>
          <Input
            placeholder="Nama lengkap nasabah"
            className={fieldClass}
            disabled={isPending}
          />
        </TextField>
        {state.errors?.nama_nasabah && (
          <p className="text-xs text-red-600 dark:text-red-400">{state.errors.nama_nasabah[0]}</p>
        )}
      </div>

      {/* No Rekening */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          No. Rekening <span className="text-red-500">*</span>
        </label>
        <TextField name="no_rekening" defaultValue={initialData?.no_rekening ?? ""}>
          <Input
            placeholder="Angka saja, maks. 30 digit"
            className={`${fieldClass} font-mono`}
            inputMode="numeric"
            maxLength={30}
            disabled={isPending}
          />
        </TextField>
        {state.errors?.no_rekening && (
          <p className="text-xs text-red-600 dark:text-red-400">{state.errors.no_rekening[0]}</p>
        )}
      </div>

      {/* Tanggal Pelunasan */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Tanggal Pelunasan <span className="text-red-500">*</span>
        </label>
        <input
          type="date"
          name="tanggal_pelunasan"
          defaultValue={toInputDate(initialData?.tanggal_pelunasan)}
          className={fieldClass}
          disabled={isPending}
          required
        />
        {state.errors?.tanggal_pelunasan && (
          <p className="text-xs text-red-600 dark:text-red-400">
            {state.errors.tanggal_pelunasan[0]}
          </p>
        )}
      </div>

      {/* Kode Lokasi Berkas */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Kode Lokasi Berkas <span className="text-red-500">*</span>
        </label>
        <TextField name="kode_lokasi_berkas" defaultValue={initialData?.kode_lokasi_berkas ?? ""}>
          <Input
            placeholder="Contoh: RAK-A1-BOX-03"
            className={`${fieldClass} uppercase`}
            disabled={isPending}
          />
        </TextField>
        {state.errors?.kode_lokasi_berkas && (
          <p className="text-xs text-red-600 dark:text-red-400">
            {state.errors.kode_lokasi_berkas[0]}
          </p>
        )}
      </div>

      {/* Keterangan */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Keterangan <span className="text-zinc-400 normal-case font-normal">(opsional)</span>
        </label>
        <textarea
          name="keterangan"
          defaultValue={initialData?.keterangan ?? ""}
          placeholder="Catatan tambahan..."
          rows={3}
          className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-bri-blue/40 transition resize-none"
          disabled={isPending}
        />
        {state.errors?.keterangan && (
          <p className="text-xs text-red-600 dark:text-red-400">{state.errors.keterangan[0]}</p>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="submit"
          isDisabled={isPending}
          className="h-11 px-8 rounded-xl font-bold text-sm bg-bri-blue text-white hover:bg-bri-blue/90 transition flex items-center gap-2"
        >
          {isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
