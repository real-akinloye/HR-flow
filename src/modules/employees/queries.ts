import { MOCK_DEPARTMENTS, MOCK_EMPLOYEES } from "@/lib/mock/data";
import type { DepartmentView, EmployeeView } from "@/types";

export async function listEmployees(filters?: {
  search?: string;
  departmentId?: string;
  status?: string;
  role?: string;
}): Promise<EmployeeView[]> {
  let list = [...MOCK_EMPLOYEES];

  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (e) =>
        e.fullName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.position.toLowerCase().includes(q),
    );
  }
  if (filters?.departmentId) {
    list = list.filter((e) => e.departmentId === filters.departmentId);
  }
  if (filters?.status) {
    list = list.filter((e) => e.status === filters.status);
  }
  if (filters?.role) {
    list = list.filter((e) => e.role === filters.role);
  }

  return list;
}

export async function getEmployeeById(
  id: string,
): Promise<EmployeeView | null> {
  return MOCK_EMPLOYEES.find((e) => e.id === id) ?? null;
}

export async function listDepartmentOptions(): Promise<DepartmentView[]> {
  return MOCK_DEPARTMENTS;
}
