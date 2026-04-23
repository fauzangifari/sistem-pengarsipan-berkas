import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { listArsipLunas } from "@/lib/arsip/get-arsip-lunas";
import { createArsip, NoRekeningDuplicateError } from "@/lib/arsip/create-arsip";
import { createArsipSchema, searchArsipQuerySchema } from "@/lib/validations/arsip";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createArsipSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const arsip = await createArsip(parsed.data);
    return NextResponse.json(arsip, { status: 201 });
  } catch (e) {
    if (e instanceof NoRekeningDuplicateError) {
      return NextResponse.json({ error: e.message }, { status: 409 });
    }
    throw e;
  }
}
