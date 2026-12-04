import { NextResponse } from "next/server";
import { getSessionViewer } from "@/lib/auth/session";
import type { CurrentViewer, Role } from "@/types";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function requireApiUser(): Promise<CurrentViewer> {
  const viewer = await getSessionViewer();
  if (!viewer) {
    throw new ApiError(401, "Authentication required.");
  }
  return viewer;
}

export async function requireApiRole(roles: Role[]): Promise<CurrentViewer> {
  const viewer = await requireApiUser();
  if (!roles.includes(viewer.role)) {
    throw new ApiError(403, "Forbidden: insufficient permissions.");
  }
  return viewer;
}

export function handleApiError(err: unknown) {
  if (err instanceof ApiError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  const message =
    err instanceof Error ? err.message : "Unexpected server error.";
  return NextResponse.json({ error: message }, { status: 500 });
}
