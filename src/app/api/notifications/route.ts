import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/auth/api";
import { getNotificationsForViewer } from "@/modules/notifications/service";

export async function GET() {
  try {
    const viewer = await requireApiUser();
    const notifications = await getNotificationsForViewer(viewer);
    return NextResponse.json({ notifications });
  } catch (err) {
    return handleApiError(err);
  }
}
