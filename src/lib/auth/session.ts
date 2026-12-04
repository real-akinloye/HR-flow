import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import type { CurrentViewer, Role } from "@/types";
import { generateOpaqueToken, hashToken } from "./crypto";

export const SESSION_COOKIE_NAME = "hrflow_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export async function createSession(employeeId: string): Promise<string> {
  const token = generateOpaqueToken(32);
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.session.create({
    data: {
      tokenHash,
      employeeId,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return token;
}

export async function deleteCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    const tokenHash = hashToken(token);
    await prisma.session.deleteMany({ where: { tokenHash } });
  }

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionViewer(): Promise<CurrentViewer | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      employee: {
        select: {
          id: true,
          fullName: true,
          email: true,
          position: true,
          role: true,
          status: true,
          departmentId: true,
          department: { select: { name: true } },
          headOf: { select: { id: true } },
        },
      },
    },
  });

  if (!session) return null;

  if (session.expiresAt <= new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  if (session.employee.status === "DEACTIVATED") {
    await prisma.session.deleteMany({
      where: { employeeId: session.employee.id },
    });
    return null;
  }

  return {
    id: session.employee.id,
    fullName: session.employee.fullName,
    email: session.employee.email,
    position: session.employee.position,
    role: session.employee.role,
    departmentId: session.employee.departmentId,
    departmentName: session.employee.department?.name ?? null,
    headedIds: session.employee.headOf.map((d) => d.id),
  };
}

export async function requireUser(): Promise<CurrentViewer> {
  const viewer = await getSessionViewer();
  if (!viewer) {
    redirect("/login");
  }
  return viewer;
}

export async function requireRole(roles: Role[]): Promise<CurrentViewer> {
  const viewer = await requireUser();
  if (!roles.includes(viewer.role)) {
    throw new Error("Forbidden: insufficient role permissions");
  }
  return viewer;
}
