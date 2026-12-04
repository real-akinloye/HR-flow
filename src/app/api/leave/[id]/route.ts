import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/auth/api";
import { getLeaveRequestByIdDb } from "@/modules/leave/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await requireApiUser();
    const { id } = await context.params;
    const leaveRequest = await getLeaveRequestByIdDb(viewer, id);
    return NextResponse.json({ leaveRequest });
  } catch (err) {
    return handleApiError(err);
  }
}
