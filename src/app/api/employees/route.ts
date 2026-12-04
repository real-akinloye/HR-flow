import { NextResponse } from "next/server";
import { handleApiError, requireApiRole } from "@/lib/auth/api";
import { createEmployeeDb, listEmployeesDb } from "@/modules/employees/service";

export async function GET(request: Request) {
  try {
    const viewer = await requireApiRole(["ADMIN", "HR_MANAGER"]);
    const url = new URL(request.url);
    const employees = await listEmployeesDb(viewer, {
      search: url.searchParams.get("search") ?? undefined,
      departmentId: url.searchParams.get("departmentId") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
      role: url.searchParams.get("role") ?? undefined,
    });
    return NextResponse.json({ employees });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const viewer = await requireApiRole(["ADMIN", "HR_MANAGER"]);
    const body: unknown = await request.json();
    const result = await createEmployeeDb(viewer, body);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
