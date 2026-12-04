import { NextResponse } from "next/server";
import { ApiError, handleApiError, requireApiUser } from "@/lib/auth/api";
import { savePrivateFile } from "@/lib/storage/local";

export async function POST(request: Request) {
  try {
    await requireApiUser();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new ApiError(400, "No file provided.");
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const saved = await savePrivateFile(buffer);

    return NextResponse.json(
      {
        fileName: file.name,
        mimeType: saved.mimeType,
        size: saved.size,
        storageKey: saved.storageKey,
      },
      { status: 201 },
    );
  } catch (err) {
    return handleApiError(err);
  }
}
