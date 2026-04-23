import prisma from "@/lib/prisma";
import { formatTanggalDMY } from "@/lib/format-date";

const SEPARATOR = ";";
const BOM = "﻿";

const HEADERS = [
  "nama_nasabah",
  "no_rekening",
  "tanggal_pelunasan",
  "kode_lokasi_berkas",
  "keterangan",
];

function escapeCell(value: string | null | undefined): string {
  const str = value ?? "";
  if (str.includes(SEPARATOR) || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportArsipCsv(): Promise<string> {
  const rows = await prisma.arsipLunas.findMany({
    where: { is_deleted: false },
    select: {
      nama_nasabah: true,
      no_rekening: true,
      tanggal_pelunasan: true,
      kode_lokasi_berkas: true,
      keterangan: true,
    },
    orderBy: [{ tanggal_pelunasan: "desc" }, { created_at: "desc" }],
  });

  const lines = [
    BOM + HEADERS.join(SEPARATOR),
    ...rows.map((r) =>
      [
        escapeCell(r.nama_nasabah),
        escapeCell(r.no_rekening),
        escapeCell(formatTanggalDMY(r.tanggal_pelunasan)),
        escapeCell(r.kode_lokasi_berkas),
        escapeCell(r.keterangan),
      ].join(SEPARATOR),
    ),
  ];

  return lines.join("\r\n");
}
