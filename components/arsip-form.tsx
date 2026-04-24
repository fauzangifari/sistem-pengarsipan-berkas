"use client";

import { useActionState } from "react";
import { Button, Input, TextField } from "@/components/heroui-client";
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
    "w-full bg-white border border-neutral-200 rounded-md h-10 px-3 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all disabled:opacity-50";

  return (
    <form action={formAction} className="space-y-6">
      {state.errors?._form && (
        <div className="rounded-md bg-danger/5 border border-danger/20 p-4 text-sm text-danger">
          {state.errors._form.join(", ")}
        </div>
      )}

      {/* Nama Nasabah */}
      <div className="space-y-2">
        <label className="block text-[13px] font-medium text-neutral-600">
          Nama Nasabah <span className="text-danger">*</span>
        </label>
        <TextField name="nama_nasabah" defaultValue={initialData?.nama_nasabah ?? ""}>
          <Input
            placeholder="Nama lengkap nasabah"
            className={fieldClass}
            disabled={isPending}
          />
        </TextField>
        {state.errors?.nama_nasabah && (
          <p className="text-xs text-danger mt-1">{state.errors.nama_nasabah[0]}</p>
        )}
      </div>

      {/* No Rekening */}
      <div className="space-y-2">
        <label className="block text-[13px] font-medium text-neutral-600">
          No. Rekening <span className="text-danger">*</span>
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
          <p className="text-xs text-danger mt-1">{state.errors.no_rekening[0]}</p>
        )}
      </div>

      {/* Tanggal Pelunasan */}
      <div className="space-y-2">
        <label className="block text-[13px] font-medium text-neutral-600">
          Tanggal Pelunasan <span className="text-danger">*</span>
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
          <p className="text-xs text-danger mt-1">
            {state.errors.tanggal_pelunasan[0]}
          </p>
        )}
      </div>

      {/* Kode Lokasi Berkas */}
      <div className="space-y-2">
        <label className="block text-[13px] font-medium text-neutral-600">
          Kode Lokasi Berkas <span className="text-danger">*</span>
        </label>
        <TextField name="kode_lokasi_berkas" defaultValue={initialData?.kode_lokasi_berkas ?? ""}>
          <Input
            placeholder="Contoh: RAK-A1-BOX-03"
            className={`${fieldClass} uppercase`}
            disabled={isPending}
          />
        </TextField>
        {state.errors?.kode_lokasi_berkas && (
          <p className="text-xs text-danger mt-1">
            {state.errors.kode_lokasi_berkas[0]}
          </p>
        )}
      </div>

      {/* Keterangan */}
      <div className="space-y-2">
        <label className="block text-[13px] font-medium text-neutral-600">
          Keterangan <span className="text-neutral-400 font-normal">(opsional)</span>
        </label>
        <textarea
          name="keterangan"
          defaultValue={initialData?.keterangan ?? ""}
          placeholder="Catatan tambahan..."
          rows={3}
          className="w-full bg-white border border-neutral-200 rounded-md px-3 py-2.5 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none disabled:opacity-50"
          disabled={isPending}
        />
        {state.errors?.keterangan && (
          <p className="text-xs text-danger mt-1">{state.errors.keterangan[0]}</p>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button
          type="submit"
          isDisabled={isPending}
          className="h-10 px-8 rounded-md font-semibold text-sm bg-accent-500 text-white hover:bg-accent-600 shadow-sm shadow-accent-500/20 transition-all flex items-center gap-2 active:scale-95"
        >
          {isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
