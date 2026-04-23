import { z } from "zod";

const noRekeningSchema = z
  .string()
  .regex(/^[0-9]{1,30}$/, "Nomor rekening hanya boleh angka, maksimal 30 digit");

export const createArsipSchema = z.object({
  nama_nasabah: z.string().min(1, "Nama nasabah wajib diisi").max(150),
  no_rekening: noRekeningSchema,
  tanggal_pelunasan: z.coerce.date({ message: "Tanggal pelunasan tidak valid" }),
  kode_lokasi_berkas: z.string().min(1, "Kode lokasi berkas wajib diisi").max(100),
  keterangan: z.string().max(5000).optional().nullable(),
});

export const updateArsipSchema = createArsipSchema.partial().omit({});

export const searchArsipQuerySchema = z.object({
  q: z.string().optional(),
  dari: z.coerce.date().optional(),
  sampai: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(10),
});

export type CreateArsipInput = z.infer<typeof createArsipSchema>;
export type UpdateArsipInput = z.infer<typeof updateArsipSchema>;
export type SearchArsipQuery = z.infer<typeof searchArsipQuerySchema>;
