"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { Printer, Filter, X } from "lucide-react";

interface ReportToolbarProps {
  dari?: string; // yyyy-mm-dd
  sampai?: string; // yyyy-mm-dd
}

export default function ReportToolbar({ dari, sampai }: ReportToolbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [filterDari, setFilterDari] = useState(dari ?? "");
  const [filterSampai, setFilterSampai] = useState(sampai ?? "");

  const hasFilter = !!(dari || sampai);

  const apply = () => {
    const params = new URLSearchParams();
    if (filterDari) params.set("dari", filterDari);
    if (filterSampai) params.set("sampai", filterSampai);
    const qs = params.toString();
    startTransition(() => {
      router.push(`${pathname}${qs ? `?${qs}` : ""}`);
    });
  };

  const reset = () => {
    setFilterDari("");
    setFilterSampai("");
    startTransition(() => {
      router.push(pathname);
    });
  };

  return (
    <div className="no-print bg-white border border-neutral-200 rounded-xl shadow-sm px-4 py-3 flex flex-col lg:flex-row gap-3 lg:items-end justify-between">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
        <div className="flex items-center gap-1.5 text-neutral-500 text-sm font-medium pb-2.5">
          <Filter size={15} />
          Periode
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[13px] font-medium text-neutral-600">Dari tanggal</span>
          <input
            type="date"
            value={filterDari}
            onChange={(e) => setFilterDari(e.target.value)}
            className="w-full sm:w-44 bg-neutral-50 rounded-md h-10 px-3 border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm text-neutral-700"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[13px] font-medium text-neutral-600">Sampai tanggal</span>
          <input
            type="date"
            value={filterSampai}
            onChange={(e) => setFilterSampai(e.target.value)}
            className="w-full sm:w-44 bg-neutral-50 rounded-md h-10 px-3 border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm text-neutral-700"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={apply}
            disabled={isPending}
            className="font-medium text-sm bg-primary-500 text-white rounded-md px-5 h-10 hover:bg-primary-600 transition-colors disabled:opacity-60"
          >
            Terapkan
          </button>
          {hasFilter && (
            <button
              type="button"
              onClick={reset}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 font-medium text-sm bg-white border border-neutral-200 text-neutral-700 rounded-md px-4 h-10 hover:bg-neutral-50 transition-colors disabled:opacity-60"
            >
              <X size={14} />
              Reset
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center justify-center gap-2 font-medium text-sm bg-accent-500 text-white rounded-md px-5 h-10 hover:bg-accent-600 transition-colors whitespace-nowrap shadow-sm shadow-accent-500/20"
      >
        <Printer size={16} />
        Cetak / Simpan PDF
      </button>
    </div>
  );
}
