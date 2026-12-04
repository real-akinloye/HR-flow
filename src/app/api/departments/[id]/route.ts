import { NextResponse } from "next/server";
import { handleApiError, requireApiRole } from "@/lib/auth/api";
import {
  getDepartmentDetailsDb,
  updateDepartmentDb,
} from "@/modules/departments/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await requireApiRole(["ADMIN", "HR_MANAGER"]);
    const { id } = await context.params;
    const details = await getDepartmentDetailsDb(viewer, id);
    return NextResponse.json(details);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await requireApiRole(["ADMIN", "HR_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const department = await updateDepartmentDb(viewer, id, body);
    return NextResponse.json({ department });
  } catch (err) {
    return handleApiError(err);
  }
}
