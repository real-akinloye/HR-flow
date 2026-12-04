import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/auth/api";
import { clockOutDb } from "@/modules/attendance/service";

export async function POST() {
  try {
    const viewer = await requireApiUser();
    const record = await clockOutDb(viewer);
    return NextResponse.json({ record });
  } catch (err) {
    return handleApiError(err);
  }
}
