import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/auth/api";
import { clockInDb } from "@/modules/attendance/service";

export async function POST() {
  try {
    const viewer = await requireApiUser();
    const record = await clockInDb(viewer);
    return NextResponse.json({ record }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
