import { NextRequest, NextResponse } from "next/server";
import { listArsipLunas } from "@/lib/arsip/get-arsip-lunas";
import { createArsip, NoRekeningDuplicateError } from "@/lib/arsip/create-arsip";
import { createArsipSchema, searchArsipQuerySchema } from "@/lib/validations/arsip";
import { requireApiCapability } from "@/lib/authz";
import { writeAuditLog } from "@/lib/audit-log";

export async function GET(req: NextRequest) {
  const authz = await requireApiCapability("arsip:read");
  if (!authz.ok) return authz.response;

  const sp = req.nextUrl.searchParams;
  const parsed = searchArsipQuerySchema.safeParse({
    q: sp.get("q") ?? undefined,
    dari: sp.get("dari") ?? undefined,
    sampai: sp.get("sampai") ?? undefined,
    page: sp.get("page") ?? undefined,
    perPage: sp.get("perPage") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await listArsipLunas(parsed.data);
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const authz = await requireApiCapability("arsip:create");
  if (!authz.ok) return authz.response;

  const body = await req.json().catch(() => null);
  const parsed = createArsipSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const arsip = await createArsip(parsed.data);
    await writeAuditLog({
      actorUserId: authz.session.user.id,
      action: "arsip.create",
      entityType: "arsip_lunas",
      entityId: arsip.id,
      metadata: { no_rekening: arsip.no_rekening, source: "api" },
    });
    return NextResponse.json(arsip, { status: 201 });
  } catch (e) {
    if (e instanceof NoRekeningDuplicateError) {
      return NextResponse.json({ error: e.message }, { status: 409 });
    }
    throw e;
  }
}
