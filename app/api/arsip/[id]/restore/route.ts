import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { restoreArsip } from "@/lib/arsip/restore-arsip";

type Params = Promise<{ id: string }>;

export async function POST(_req: NextRequest, { params }: { params: Params }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const result = await restoreArsip(id);
  if (result.count === 0) {
    return NextResponse.json({ error: "Tidak ditemukan atau belum dihapus" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
