import { NextResponse } from "next/server";
import { handleApiError, requireApiRole } from "@/lib/auth/api";
import { deactivateEmployeeDb } from "@/modules/employees/service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await requireApiRole(["ADMIN", "HR_MANAGER"]);
    const { id } = await context.params;
    const employee = await deactivateEmployeeDb(viewer, id);
    return NextResponse.json({ employee });
  } catch (err) {
    return handleApiError(err);
  }
}
