import { z } from "zod";

export const leaveRequestSchema = z
  .object({
    type: z.enum(["ANNUAL", "SICK", "PARENTAL", "UNPAID", "OTHER"]),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    reason: z.string().trim().min(5, "Please provide a brief reason"),
  })
  .refine((data) => data.startDate <= data.endDate, {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });

export type LeaveRequestInput = z.infer<typeof leaveRequestSchema>;

export const leaveRejectSchema = z.object({
  reviewNote: z.string().trim().min(3, "Please provide a rejection note"),
});
