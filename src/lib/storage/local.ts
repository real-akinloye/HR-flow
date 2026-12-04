import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { ApiError } from "@/lib/auth/api";

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB

const STORAGE_ROOT =
  process.env.STORAGE_DIR ||
  (process.env.VERCEL
    ? path.join(os.tmpdir(), "hrflow-storage")
    : path.join(process.cwd(), ".storage"));

export function detectAllowedMimeType(buffer: Buffer): string | null {
  if (buffer.length >= 4) {
    // PDF: %PDF
    if (
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46
    ) {
      return "application/pdf";
    }
    // PNG
    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      return "image/png";
    }
    // JPEG
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return "image/jpeg";
    }
    // GIF
    if (
      buffer[0] === 0x47 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x38
    ) {
      return "image/gif";
    }
    // ZIP / DOCX
    if (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    ) {
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    }
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  // Plain text / CSV (no null bytes)
  if (buffer.length > 0 && !buffer.includes(0x00)) {
    return "text/plain";
  }

  return null;
}

export async function savePrivateFile(buffer: Buffer): Promise<{
  storageKey: string;
  mimeType: string;
  size: number;
}> {
  if (buffer.byteLength === 0) {
    throw new ApiError(400, "Uploaded file is empty.");
  }
  if (buffer.byteLength > MAX_ATTACHMENT_BYTES) {
    throw new ApiError(400, "File exceeds 5 MB limit.");
  }

  const mimeType = detectAllowedMimeType(buffer);
  if (!mimeType) {
    throw new ApiError(
      400,
      "Unsupported file content. Allowed: PNG, JPEG, GIF, WEBP, PDF, DOCX, TXT.",
    );
  }

  const storageKey = `${crypto.randomUUID()}`;
  await fs.mkdir(STORAGE_ROOT, { recursive: true });
  await fs.writeFile(path.join(STORAGE_ROOT, storageKey), buffer);

  return {
    storageKey,
    mimeType,
    size: buffer.byteLength,
  };
}

export async function readPrivateFile(storageKey: string): Promise<Buffer> {
  const safeKey = path.basename(storageKey);
  if (safeKey !== storageKey) {
    throw new ApiError(400, "Invalid storage key.");
  }
  try {
    return await fs.readFile(path.join(STORAGE_ROOT, safeKey));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      throw new ApiError(404, "Attachment file not found in storage.");
    }
    throw err;
  }
}
