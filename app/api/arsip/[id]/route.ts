import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getArsipById } from "@/lib/arsip/get-arsip-by-id";
import { updateArsip } from "@/lib/arsip/update-arsip";
import { softDeleteArsip } from "@/lib/arsip/soft-delete-arsip";
import { updateArsipSchema } from "@/lib/validations/arsip";
import { NoRekeningDuplicateError } from "@/lib/arsip/create-arsip";

type Params = Promise<{ id: string }>;

export async function GET(_req: NextRequest, { params }: { params: Params }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const arsip = await getArsipById(id);
  if (!arsip) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  return NextResponse.json(arsip);
}

export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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
    return NextResponse.json({ success: true });
  } catch (e) {
    if (e instanceof NoRekeningDuplicateError) {
      return NextResponse.json({ error: e.message }, { status: 409 });
    }
    throw e;
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Params }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const result = await softDeleteArsip(id);
  if (result.count === 0) {
    return NextResponse.json({ error: "Tidak ditemukan atau sudah dihapus" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
