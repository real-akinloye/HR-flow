import type { DepartmentView, EmployeeView } from "@/types";

export async function listEmployees(filters?: {
  search?: string;
  departmentId?: string;
  status?: string;
  role?: string;
}): Promise<EmployeeView[]> {
  const params = new URLSearchParams();
  if (filters?.search?.trim()) params.set("search", filters.search.trim());
  if (filters?.departmentId) params.set("departmentId", filters.departmentId);
  if (filters?.status) params.set("status", filters.status);
  if (filters?.role) params.set("role", filters.role);

  const qs = params.toString();
  const res = await fetch(`/api/employees${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { employees?: EmployeeView[] };
  return data.employees ?? [];
}

export async function getEmployeeById(
  id: string,
): Promise<EmployeeView | null> {
  const res = await fetch(`/api/employees/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { employee?: EmployeeView | null };
  return data.employee ?? null;
}

export async function listDepartmentOptions(): Promise<DepartmentView[]> {
  const res = await fetch("/api/departments", { cache: "no-store" });
  if (!res.ok) return [];
  const data = (await res.json()) as { departments?: DepartmentView[] };
  return data.departments ?? [];
}
