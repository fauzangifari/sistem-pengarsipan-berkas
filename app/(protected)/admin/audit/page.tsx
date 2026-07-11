import { requirePageCapability } from "@/lib/authz";
import { listAuditLogs, getDistinctAuditActions } from "@/lib/audit/get-audit-logs";
import { searchAuditQuerySchema } from "@/lib/validations/audit";
import AuditTable from "./audit-table";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminAuditPage({ searchParams }: PageProps) {
  await requirePageCapability("audit:read");
  const sp = await searchParams;

  const toStr = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : (v ?? undefined);

  const query = searchAuditQuerySchema.parse({
    q: toStr(sp.q),
    action: toStr(sp.action),
    dari: toStr(sp.dari),
    sampai: toStr(sp.sampai),
    page: toStr(sp.page),
    perPage: toStr(sp.perPage),
  });

  const [{ data, total, page, perPage }, actions] = await Promise.all([
    listAuditLogs(query),
    getDistinctAuditActions(),
  ]);

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900">
          Log Aktivitas
        </h1>
        <p className="text-neutral-500 text-sm mt-1">
          Riwayat seluruh aktivitas pengguna di sistem (jejak audit).
        </p>
      </section>

      <AuditTable
        logs={data}
        total={total}
        page={page}
        perPage={perPage}
        actions={actions}
        query={query}
      />
    </div>
  );
}
