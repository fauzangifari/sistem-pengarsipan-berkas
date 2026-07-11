"use client";

import { useActionState, useEffect, useState } from "react";
import { updateSystemSettingsAction, type SettingsActionState } from "./actions";

type SettingsFormProps = {
  initialValues: {
    defaultPerPage: number;
    exportEnabled: boolean;
    allowBulkRestore: boolean;
  };
};

export default function SettingsForm({ initialValues }: SettingsFormProps) {
  const [state, formAction, isPending] = useActionState<SettingsActionState, FormData>(
    updateSystemSettingsAction,
    {},
  );
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (!state.success) return;
    setShowToast(true);
    const timer = window.setTimeout(() => setShowToast(false), 2500);
    return () => window.clearTimeout(timer);
  }, [state.success]);

  return (
    <>
      {showToast && (
        <div className="fixed right-5 top-5 z-50 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 shadow-lg">
          Pengaturan berhasil disimpan.
        </div>
      )}

      <form action={formAction} className="space-y-5 max-w-xl">
        {state.errors?._form && (
          <div className="rounded-md border border-danger-soft-hover bg-danger/5 px-4 py-3 text-sm text-danger">
            {state.errors._form.join(", ")}
          </div>
        )}

        <div className="space-y-1">
          <label htmlFor="defaultPerPage" className="block text-sm font-medium text-neutral-700">
            Default item per halaman
          </label>
          <input
            id="defaultPerPage"
            name="defaultPerPage"
            type="number"
            min={5}
            max={100}
            defaultValue={initialValues.defaultPerPage}
            className="h-10 w-full rounded-md border border-neutral-200 px-3 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="exportEnabled" className="block text-sm font-medium text-neutral-700">
            Aktifkan export CSV
          </label>
          <select
            id="exportEnabled"
            name="exportEnabled"
            defaultValue={String(initialValues.exportEnabled)}
            className="h-10 w-full rounded-md border border-neutral-200 px-3 text-sm bg-white"
          >
            <option value="true">Ya</option>
            <option value="false">Tidak</option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="allowBulkRestore" className="block text-sm font-medium text-neutral-700">
            Izinkan restore massal
          </label>
          <select
            id="allowBulkRestore"
            name="allowBulkRestore"
            defaultValue={String(initialValues.allowBulkRestore)}
            className="h-10 w-full rounded-md border border-neutral-200 px-3 text-sm bg-white"
          >
            <option value="true">Ya</option>
            <option value="false">Tidak</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="h-10 px-4 rounded-md bg-primary-500 text-white text-sm font-medium hover:bg-primary-600 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isPending ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </form>
    </>
  );
}
