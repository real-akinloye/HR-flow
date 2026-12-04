import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/auth/api";
import {
  getConversationMessagesDb,
  replyToConversationDb,
} from "@/modules/messages/service";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await requireApiUser();
    const { id } = await context.params;
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get("limit") ?? "30");
    const data = await getConversationMessagesDb(
      viewer,
      id,
      Number.isFinite(limit) && limit > 0 ? Math.min(limit, 100) : 30,
    );
    return NextResponse.json(data);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await requireApiUser();
    const { id } = await context.params;
    const body: unknown = await request.json();
    const message = await replyToConversationDb(viewer, id, body);
    return NextResponse.json({ message }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
