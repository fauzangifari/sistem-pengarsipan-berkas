import { z } from "zod";

export const searchAuditQuerySchema = z.object({
  q: z.string().optional(),
  action: z.string().optional(),
  dari: z.coerce.date().optional(),
  sampai: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
});

export type SearchAuditQuery = z.infer<typeof searchAuditQuerySchema>;
