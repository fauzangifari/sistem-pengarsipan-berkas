import { NextRequest, NextResponse } from "next/server";
import { restoreArsip } from "@/lib/arsip/restore-arsip";
import { requireApiCapability } from "@/lib/authz";
import { writeAuditLog } from "@/lib/audit-log";

type Params = Promise<{ id: string }>;

export async function POST(_req: NextRequest, { params }: { params: Params }) {
  const authz = await requireApiCapability("arsip:restore");
  if (!authz.ok) return authz.response;

  const { id } = await params;
  const result = await restoreArsip(id);
  if (result.count === 0) {
    return NextResponse.json({ error: "Tidak ditemukan atau belum dihapus" }, { status: 404 });
  }
  await writeAuditLog({
    actorUserId: authz.session.user.id,
    action: "arsip.restore",
    entityType: "arsip_lunas",
    entityId: id,
    metadata: { source: "api" },
  });
  return NextResponse.json({ success: true });
}
