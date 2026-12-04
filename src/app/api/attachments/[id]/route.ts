import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/auth/api";
import { readPrivateFile } from "@/lib/storage/local";
import { getAuthorizedAttachmentDb } from "@/modules/messages/service";

const INLINE_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
]);

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await requireApiUser();
    const { id } = await context.params;
    const attachment = await getAuthorizedAttachmentDb(viewer, id);
    const buffer = await readPrivateFile(attachment.storageKey);

    const url = new URL(request.url);
    const forceDownload = url.searchParams.get("download") === "1";
    const canInline =
      !forceDownload && INLINE_MIME_TYPES.has(attachment.mimeType);

    const safeFileName = attachment.fileName.replace(/["\r\n]/g, "_");
    const disposition = canInline
      ? `inline; filename="${safeFileName}"`
      : `attachment; filename="${safeFileName}"`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": attachment.mimeType,
        "Content-Disposition": disposition,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
