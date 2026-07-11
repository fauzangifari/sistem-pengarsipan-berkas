import { requirePageCapability } from "@/lib/authz";
import { listArsipLunas } from "@/lib/arsip/get-arsip-lunas";
import { getSystemSettings } from "@/lib/system-settings";
import { searchArsipQuerySchema } from "@/lib/validations/arsip";
import ArsipTable from "@/components/arsip-table";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ArsipPage({ searchParams }: PageProps) {
  await requirePageCapability("arsip:read");
  const sp = await searchParams;
  const settings = await getSystemSettings();

  const toStr = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : (v ?? undefined);

  const query = searchArsipQuerySchema.parse({
    q: toStr(sp.q),
    dari: toStr(sp.dari),
    sampai: toStr(sp.sampai),
    page: toStr(sp.page),
    perPage: toStr(sp.perPage) ?? String(settings.defaultPerPage),
  });

  const { data: arsipList, total, page, perPage } = await listArsipLunas(query);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900">
          Arsip Lunas
        </h1>
        <p className="text-neutral-500 text-sm mt-1">
          Daftar seluruh arsip berkas pelunasan nasabah
        </p>
      </section>

      {/* Table */}
      <ArsipTable
        arsipList={arsipList}
        total={total}
        page={page}
        perPage={perPage}
        isExportEnabled={settings.exportEnabled}
        query={query}
      />
    </div>
  );
}
