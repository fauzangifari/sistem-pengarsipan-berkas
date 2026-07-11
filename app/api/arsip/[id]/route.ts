import { NextRequest, NextResponse } from "next/server";
import { getArsipById } from "@/lib/arsip/get-arsip-by-id";
import { updateArsip } from "@/lib/arsip/update-arsip";
import { softDeleteArsip } from "@/lib/arsip/soft-delete-arsip";
import { updateArsipSchema } from "@/lib/validations/arsip";
import { NoRekeningDuplicateError } from "@/lib/arsip/create-arsip";
import { requireApiCapability } from "@/lib/authz";
import { writeAuditLog } from "@/lib/audit-log";

type Params = Promise<{ id: string }>;

export async function GET(_req: NextRequest, { params }: { params: Params }) {
  const authz = await requireApiCapability("arsip:read");
  if (!authz.ok) return authz.response;

  const { id } = await params;
  const arsip = await getArsipById(id);
  if (!arsip) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  return NextResponse.json(arsip);
}

export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const authz = await requireApiCapability("arsip:update");
  if (!authz.ok) return authz.response;

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = updateArsipSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const result = await updateArsip(id, parsed.data);
    if (result.count === 0) {
      return NextResponse.json({ error: "Tidak ditemukan atau sudah dihapus" }, { status: 404 });
    }
    await writeAuditLog({
      actorUserId: authz.session.user.id,
      action: "arsip.update",
      entityType: "arsip_lunas",
      entityId: id,
      metadata: { source: "api", no_rekening: parsed.data.no_rekening },
    });
    return NextResponse.json({ success: true });
  } catch (e) {
    if (e instanceof NoRekeningDuplicateError) {
      return NextResponse.json({ error: e.message }, { status: 409 });
    }
    throw e;
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Params }) {
  const authz = await requireApiCapability("arsip:delete");
  if (!authz.ok) return authz.response;

  const { id } = await params;
  const result = await softDeleteArsip(id);
  if (result.count === 0) {
    return NextResponse.json({ error: "Tidak ditemukan atau sudah dihapus" }, { status: 404 });
  }
  await writeAuditLog({
    actorUserId: authz.session.user.id,
    action: "arsip.soft_delete",
    entityType: "arsip_lunas",
    entityId: id,
    metadata: { source: "api" },
  });
  return NextResponse.json({ success: true });
}
