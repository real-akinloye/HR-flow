import { z } from "zod";

export const employeeFormSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid work email is required"),
  phone: z.string().trim().min(6, "Phone number is required"),
  position: z.string().trim().min(2, "Position is required"),
  role: z.enum(["ADMIN", "HR_MANAGER", "EMPLOYEE"]),
  status: z.enum(["ACTIVE", "ON_LEAVE", "DEACTIVATED"]).optional(),
  departmentId: z.string().nullable(),
  dateJoined: z.string().min(1, "Join date is required"),
});

export type EmployeeFormInput = z.infer<typeof employeeFormSchema>;
