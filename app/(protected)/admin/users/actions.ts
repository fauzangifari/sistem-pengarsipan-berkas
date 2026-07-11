"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireActionCapability } from "@/lib/authz";
import { writeAuditLog } from "@/lib/audit-log";

const createUserSchema = z.object({
  username: z.string().trim().min(3).max(50),
  password: z.string().min(6).max(200),
  role: z.enum(["ADMIN", "STAFF"]),
});

const updateRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["ADMIN", "STAFF"]),
});

const toggleActiveSchema = z.object({
  userId: z.string().uuid(),
  isActive: z.enum(["true", "false"]),
});

const resetPasswordSchema = z.object({
  userId: z.string().uuid(),
  newPassword: z.string().min(6).max(200),
});

export async function createUserAction(formData: FormData) {
  const session = await requireActionCapability("users:manage");
  const parsed = createUserSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Input tidak valid");
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.adminUser.create({
    data: {
      username: parsed.data.username,
      password_hash: passwordHash,
      role: parsed.data.role,
      is_active: true,
    },
    select: { id: true, username: true, role: true },
  });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "users.create",
    entityType: "admin_user",
    entityId: user.id,
    metadata: { username: user.username, role: user.role },
  });
  revalidatePath("/admin/users");
}

export async function updateUserRoleAction(formData: FormData) {
  const session = await requireActionCapability("roles:manage");
  const parsed = updateRoleSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Input tidak valid");
  }

  const updated = await prisma.adminUser.update({
    where: { id: parsed.data.userId },
    data: { role: parsed.data.role },
    select: { id: true, username: true, role: true },
  });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "users.role.update",
    entityType: "admin_user",
    entityId: updated.id,
    metadata: { username: updated.username, role: updated.role },
  });
  revalidatePath("/admin/users");
}

export async function toggleUserActiveAction(formData: FormData) {
  const session = await requireActionCapability("users:manage");
  const parsed = toggleActiveSchema.safeParse({
    userId: formData.get("userId"),
    isActive: formData.get("isActive"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Input tidak valid");
  }

  if (parsed.data.userId === session.user.id && parsed.data.isActive === "false") {
    throw new Error("Akun sendiri tidak bisa dinonaktifkan");
  }

  const updated = await prisma.adminUser.update({
    where: { id: parsed.data.userId },
    data: { is_active: parsed.data.isActive === "true" },
    select: { id: true, username: true, is_active: true },
  });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "users.status.update",
    entityType: "admin_user",
    entityId: updated.id,
    metadata: { username: updated.username, is_active: updated.is_active },
  });
  revalidatePath("/admin/users");
}

export async function resetUserPasswordAction(formData: FormData) {
  const session = await requireActionCapability("users:manage");
  const parsed = resetPasswordSchema.safeParse({
    userId: formData.get("userId"),
    newPassword: formData.get("newPassword"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Input tidak valid");
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
  const updated = await prisma.adminUser.update({
    where: { id: parsed.data.userId },
    data: { password_hash: passwordHash },
    select: { id: true, username: true },
  });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "users.password.reset",
    entityType: "admin_user",
    entityId: updated.id,
    metadata: { username: updated.username },
  });
  revalidatePath("/admin/users");
}
