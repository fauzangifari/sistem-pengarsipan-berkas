import { NextResponse } from "next/server";
import { exportArsipCsv } from "@/lib/arsip/export-arsip-csv";
import { requireApiCapability } from "@/lib/authz";
import prisma from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit-log";

export async function GET() {
  const authz = await requireApiCapability("arsip:export");
  if (!authz.ok) return authz.response;

  const exportSetting = await prisma.systemSetting.findUnique({
    where: { key: "export_enabled" },
    select: { value: true },
  });
  if (exportSetting?.value === "false") {
    return NextResponse.json({ error: "Export dinonaktifkan oleh admin" }, { status: 403 });
  }

  const csv = await exportArsipCsv();
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, "0");
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const yyyy = today.getFullYear();
  const filename = `arsip-lunas-${yyyy}${mm}${dd}.csv`;

  await writeAuditLog({
    actorUserId: authz.session.user.id,
    action: "arsip.export",
    entityType: "arsip_lunas",
    metadata: { source: "api", filename },
  });

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
