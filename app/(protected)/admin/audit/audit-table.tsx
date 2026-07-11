"use client";

import { TextField, Input } from "@/components/heroui-client";
import { useRouter, usePathname } from "next/navigation";
import { useCallback, useState, useRef, useTransition } from "react";
import {
  Search,
  Filter,
  ChevronRight,
  ChevronLeft,
  User as UserIcon,
  Server,
} from "lucide-react";
import {
  getActionMeta,
  badgeToneClass,
  entityLabel,
} from "@/lib/audit/action-labels";
import type { SearchAuditQuery } from "@/lib/validations/audit";

interface AuditLogRow {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: unknown;
  created_at: Date;
  actor: { username: string } | null;
}

interface AuditTableProps {
  logs: AuditLogRow[];
  total: number;
  page: number;
  perPage: number;
  actions: string[];
  query: Partial<SearchAuditQuery>;
}

function formatWaktu(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toDateInput(d?: Date | string | null): string {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toISOString().slice(0, 10);
}

function metadataSummary(metadata: unknown): string | null {
  if (metadata === null || metadata === undefined) return null;
  if (typeof metadata !== "object") return String(metadata);
  const entries = Object.entries(metadata as Record<string, unknown>);
  if (entries.length === 0) return null;
  return entries
    .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
    .join(" · ");
}

export default function AuditTable({
  logs,
  total,
  page,
  perPage,
  actions,
  query,
}: AuditTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [searchValue, setSearchValue] = useState(query.q ?? "");
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [showFilter, setShowFilter] = useState(false);
  const [filterAction, setFilterAction] = useState(query.action ?? "");
  const [filterDari, setFilterDari] = useState(toDateInput(query.dari));
  const [filterSampai, setFilterSampai] = useState(toDateInput(query.sampai));

  const pages = Math.ceil(total / perPage);
  const hasActiveFilter = !!(query.action || query.dari || query.sampai);

  const buildUrl = useCallback(
    (patch: Partial<SearchAuditQuery>) => {
      const params = new URLSearchParams();
      const merged = { ...query, ...patch };
      if (merged.q) params.set("q", merged.q);
      if (merged.action) params.set("action", merged.action);
      if (merged.dari) params.set("dari", toDateInput(merged.dari));
      if (merged.sampai) params.set("sampai", toDateInput(merged.sampai));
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
          action: filterAction || undefined,
          dari: filterDari ? new Date(filterDari) : undefined,
          sampai: filterSampai ? new Date(filterSampai) : undefined,
          page: 1,
        }),
      );
    });
  };

  const handleClearFilter = () => {
    setFilterAction("");
    setFilterDari("");
    setFilterSampai("");
    startTransition(() => {
      router.push(
        buildUrl({ action: undefined, dari: undefined, sampai: undefined, page: 1 }),
      );
    });
  };

  const goToPage = (p: number) => {
    startTransition(() => {
      router.push(buildUrl({ page: p }));
    });
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-neutral-200 flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
        <div className="w-full sm:max-w-xs md:max-w-sm">
          <TextField value={searchValue} onChange={handleSearchChange} aria-label="Cari log">
            <div className="relative">
              <Input
                placeholder="Cari aksi, entitas, atau ID..."
                className="w-full bg-neutral-50 hover:bg-neutral-100 transition-colors rounded-md h-10 pl-10 pr-3 border border-neutral-200 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 outline-none text-sm text-neutral-900"
              />
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
                size={15}
              />
            </div>
          </TextField>
        </div>

        <button
          type="button"
          onClick={() => setShowFilter(!showFilter)}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 font-medium text-sm rounded-md px-4 h-10 border transition-colors whitespace-nowrap ${
            showFilter || hasActiveFilter
              ? "bg-primary-50 border-primary-200 text-primary-700"
              : "bg-white border-neutral-200 text-neutral-900 hover:bg-neutral-50"
          }`}
        >
          <Filter size={15} />
          Filter
          {hasActiveFilter && <span className="h-1.5 w-1.5 rounded-full bg-primary-500 shrink-0" />}
        </button>
      </div>

      {/* Filter Panel */}
      {showFilter && (
        <div className="px-4 py-3 border-b border-neutral-200 bg-neutral-50/60">
          <div className="flex flex-col sm:flex-row gap-3 items-end flex-wrap">
            <div className="flex flex-col gap-1">
              <span className="text-[13px] font-medium text-neutral-600">Jenis aksi</span>
              <select
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                className="w-full sm:w-52 bg-white rounded-md h-10 px-3 border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm text-neutral-700"
              >
                <option value="">Semua aksi</option>
                {actions.map((a) => (
                  <option key={a} value={a}>
                    {getActionMeta(a).label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[13px] font-medium text-neutral-600">Dari tanggal</span>
              <input
                type="date"
                value={filterDari}
                onChange={(e) => setFilterDari(e.target.value)}
                className="w-full sm:w-44 bg-white rounded-md h-10 px-3 border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm text-neutral-700"
              />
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
              <button
                type="button"
                onClick={handleClearFilter}
                className="font-medium text-sm bg-white border border-neutral-200 text-neutral-900 rounded-md px-4 h-10 hover:bg-neutral-50 transition-colors"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handleApplyFilter}
                className="font-medium text-sm bg-primary-500 text-white rounded-md px-5 h-10 hover:bg-primary-600 transition-colors"
              >
                Terapkan
              </button>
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
                Waktu
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-600 whitespace-nowrap">
                Aktor
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-600 whitespace-nowrap">
                Aksi
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-600 whitespace-nowrap">
                Entitas
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600">
                Detail
              </th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-16 text-center text-neutral-400 text-sm">
                  Tidak ada aktivitas ditemukan.
                </td>
              </tr>
            ) : (
              logs.map((log) => {
                const meta = getActionMeta(log.action);
                const summary = metadataSummary(log.metadata);
                return (
                  <tr
                    key={log.id}
                    className="border-b border-neutral-100 last:border-none hover:bg-neutral-50/60 transition-colors align-top"
                  >
                    <td className="px-6 py-4 text-sm text-neutral-600 whitespace-nowrap">
                      {formatWaktu(log.created_at)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {log.actor ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-800">
                          <UserIcon size={14} className="text-neutral-400" />
                          {log.actor.username}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-sm text-neutral-400 italic">
                          <Server size={14} />
                          Sistem
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center h-6 px-2.5 rounded-full text-xs font-medium ring-1 ring-inset ${badgeToneClass[meta.tone]}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-sm text-neutral-700">{entityLabel(log.entity_type)}</span>
                      {log.entity_id && (
                        <span
                          className="block font-mono text-[11px] text-neutral-400 truncate max-w-[160px]"
                          title={log.entity_id}
                        >
                          {log.entity_id}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {summary ? (
                        <span
                          className="text-xs text-neutral-500 line-clamp-2 max-w-md"
                          title={summary}
                        >
                          {summary}
                        </span>
                      ) : (
                        <span className="text-xs text-neutral-300">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Pagination */}
      <div className="bg-neutral-50 border-t border-neutral-200 px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
        <p className="text-xs text-neutral-400">
          Menampilkan <span className="font-medium text-neutral-700">{logs.length}</span> dari{" "}
          <span className="font-medium text-neutral-700">{total}</span> aktivitas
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
                  <span key={`ellipsis-${idx}`} className="px-1 text-neutral-400 text-sm">
                    …
                  </span>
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
  );
}
