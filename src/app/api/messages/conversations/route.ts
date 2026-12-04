import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/auth/api";
import {
  listAccessibleConversationsDb,
  startConversationDb,
} from "@/modules/messages/service";

export async function GET() {
  try {
    const viewer = await requireApiUser();
    const conversations = await listAccessibleConversationsDb(viewer);
    return NextResponse.json({ conversations });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const viewer = await requireApiUser();
    const body: unknown = await request.json();
    const result = await startConversationDb(viewer, body);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
