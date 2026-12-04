import { z } from "zod";

export const attachmentMetaSchema = z.object({
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  size: z.number().int().positive().max(5 * 1024 * 1024),
  storageKey: z.string().min(1),
});

export const sendMessageSchema = z.object({
  content: z.string().trim().min(1, "Message cannot be empty"),
  senderDepartmentId: z.string().nullable().optional(),
  attachment: attachmentMetaSchema.nullable().optional(),
});

export const newConversationSchema = z.object({
  targetType: z.enum(["EMPLOYEE", "DEPARTMENT"]),
  targetId: z.string().min(1, "Select a recipient"),
  sendAsDepartmentId: z.string().nullable().optional(),
  content: z.string().trim().min(1, "Enter an opening message"),
});
