import { z } from "zod";

export const departmentFormSchema = z.object({
  name: z.string().trim().min(2, "Department name is required"),
  description: z.string().trim().min(4, "Description is required"),
  parentId: z.string().nullable(),
  headId: z.string().nullable(),
});

export type DepartmentFormInput = z.infer<typeof departmentFormSchema>;
