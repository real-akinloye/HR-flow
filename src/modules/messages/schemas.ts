import { z } from "zod";

export const sendMessageSchema = z.object({
  content: z.string().trim().min(1, "Message cannot be empty"),
  senderDepartmentId: z.string().nullable().optional(),
});

export const newConversationSchema = z.object({
  targetType: z.enum(["EMPLOYEE", "DEPARTMENT"]),
  targetId: z.string().min(1, "Select a recipient"),
  sendAsDepartmentId: z.string().nullable().optional(),
  content: z.string().trim().min(1, "Enter an opening message"),
});
