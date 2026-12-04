import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError, requireApiRole } from "@/lib/auth/api";
import { reviewLeaveDb } from "@/modules/leave/service";

const reviewBodySchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await requireApiRole(["ADMIN", "HR_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = reviewBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid review decision." },
        { status: 400 },
      );
    }

    const leaveRequest = await reviewLeaveDb(
      viewer,
      id,
      parsed.data.decision,
      parsed.data.reviewNote,
    );
    return NextResponse.json({ leaveRequest });
  } catch (err) {
    return handleApiError(err);
  }
}
