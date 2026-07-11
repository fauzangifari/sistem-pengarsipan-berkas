import { auth } from "@/auth";
import type { Session } from "next-auth";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";

export type AppRole = "ADMIN" | "STAFF";
export type AuthSession = Session & {
  user: NonNullable<Session["user"]> & { id: string; role: AppRole };
};

export type Capability =
  | "arsip:read"
  | "arsip:create"
  | "arsip:update"
  | "arsip:delete"
  | "arsip:restore"
  | "arsip:export"
  | "users:manage"
  | "roles:manage"
  | "settings:manage"
  | "audit:read";

const roleCapabilities: Record<AppRole, ReadonlySet<Capability>> = {
  STAFF: new Set([
    "arsip:read",
    "arsip:create",
    "arsip:update",
    "arsip:delete",
    "arsip:restore",
    "arsip:export",
  ]),
  ADMIN: new Set([
    "arsip:read",
    "arsip:create",
    "arsip:update",
    "arsip:delete",
    "arsip:restore",
    "arsip:export",
    "users:manage",
    "roles:manage",
    "settings:manage",
    "audit:read",
  ]),
};

export function can(role: AppRole | null | undefined, capability: Capability): boolean {
  return !!role && roleCapabilities[role].has(capability);
}

function extractRole(user: Session["user"]): AppRole | null {
  const role = (user as { role?: unknown } | undefined)?.role;
  return role === "ADMIN" || role === "STAFF" ? role : null;
}

function normalizeSession(session: Session): AuthSession {
  const role = extractRole(session.user);
  const id = (session.user as { id?: unknown } | undefined)?.id;
  if (!session.user || !role || typeof id !== "string") {
    throw new Error("Unauthorized");
  }
  return {
    ...session,
    user: {
      ...session.user,
      id,
      role,
    },
  };
}

export async function requireActionCapability(capability: Capability): Promise<AuthSession> {
  const session = await auth();
  if (!session) {
    throw new Error("Unauthorized");
  }
  const normalized = normalizeSession(session);
  if (!can(normalized.user.role, capability)) {
    throw new Error("Forbidden");
  }
  return normalized;
}

export async function requirePageCapability(capability: Capability): Promise<AuthSession> {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }
  let normalized: AuthSession;
  try {
    normalized = normalizeSession(session);
  } catch {
    redirect("/login");
  }
  if (!can(normalized.user.role, capability)) {
    redirect("/dashboard");
  }
  return normalized;
}

type ApiAuthResult =
  | { ok: true; session: AuthSession }
  | { ok: false; response: NextResponse };

export async function requireApiCapability(capability: Capability): Promise<ApiAuthResult> {
  const session = await auth();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  let normalized: AuthSession;
  try {
    normalized = normalizeSession(session);
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (!can(normalized.user.role, capability)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { ok: true, session: normalized };
}
