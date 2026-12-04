import { NextResponse } from "next/server";
import {
  handleApiError,
  requireApiRole,
  requireApiUser,
} from "@/lib/auth/api";
import {
  getEmployeeByIdDb,
  updateEmployeeDb,
} from "@/modules/employees/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await requireApiUser();
    const { id } = await context.params;
    const employee = await getEmployeeByIdDb(viewer, id);
    return NextResponse.json({ employee });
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
    const employee = await updateEmployeeDb(viewer, id, body);
    return NextResponse.json({ employee });
  } catch (err) {
    return handleApiError(err);
  }
}
