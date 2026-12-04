import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/auth/api";
import { listAttendanceDb } from "@/modules/attendance/service";

export async function GET(request: Request) {
  try {
    const viewer = await requireApiUser();
    const url = new URL(request.url);
    const rows = await listAttendanceDb(viewer, {
      employeeId: url.searchParams.get("employeeId") ?? undefined,
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
    });
    return NextResponse.json({ attendance: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
