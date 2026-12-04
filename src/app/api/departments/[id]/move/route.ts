import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError, requireApiRole } from "@/lib/auth/api";
import { moveDepartmentDb } from "@/modules/departments/service";

const moveSchema = z.object({
  parentId: z.string().nullable(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await requireApiRole(["ADMIN", "HR_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = moveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid parentId payload." },
        { status: 400 },
      );
    }
    await moveDepartmentDb(viewer, id, parsed.data.parentId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
