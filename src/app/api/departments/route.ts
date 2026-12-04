import { NextResponse } from "next/server";
import {
  handleApiError,
  requireApiRole,
  requireApiUser,
} from "@/lib/auth/api";
import {
  createDepartmentDb,
  listDepartmentsDb,
} from "@/modules/departments/service";

export async function GET() {
  try {
    await requireApiUser();
    const departments = await listDepartmentsDb();
    return NextResponse.json({ departments });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const viewer = await requireApiRole(["ADMIN", "HR_MANAGER"]);
    const body: unknown = await request.json();
    const department = await createDepartmentDb(viewer, body);
    return NextResponse.json({ department }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
