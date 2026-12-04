import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/auth/api";
import { listLeaveRequestsDb, submitLeaveDb } from "@/modules/leave/service";

export async function GET(request: Request) {
  try {
    const viewer = await requireApiUser();
    const url = new URL(request.url);
    const leaveRequests = await listLeaveRequestsDb(viewer, {
      requesterId: url.searchParams.get("requesterId") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
    });
    return NextResponse.json({ leaveRequests });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const viewer = await requireApiUser();
    const body: unknown = await request.json();
    const leaveRequest = await submitLeaveDb(viewer, body);
    return NextResponse.json({ leaveRequest }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
