import type { DepartmentView, EmployeeView } from "@/types";

export async function listDepartments(): Promise<DepartmentView[]> {
  const res = await fetch("/api/departments", { cache: "no-store" });
  if (!res.ok) return [];
  const data = (await res.json()) as { departments?: DepartmentView[] };
  return data.departments ?? [];
}

export async function getDepartmentDetails(id: string): Promise<{
  department: DepartmentView | null;
  ancestors: DepartmentView[];
  children: DepartmentView[];
  members: EmployeeView[];
  allDepartments: DepartmentView[];
}> {
  const [detailRes, allDepartments] = await Promise.all([
    fetch(`/api/departments/${encodeURIComponent(id)}`, { cache: "no-store" }),
    listDepartments(),
  ]);

  if (!detailRes.ok) {
    return {
      department: null,
      ancestors: [],
      children: [],
      members: [],
      allDepartments,
    };
  }

  const data = (await detailRes.json()) as {
    department?: DepartmentView | null;
    ancestors?: DepartmentView[];
    children?: DepartmentView[];
    members?: EmployeeView[];
  };

  return {
    department: data.department ?? null,
    ancestors: data.ancestors ?? [],
    children: data.children ?? [],
    members: data.members ?? [],
    allDepartments,
  };
}

export async function listActiveEmployeesForHead(): Promise<EmployeeView[]> {
  const res = await fetch("/api/employees?status=ACTIVE", { cache: "no-store" });
  if (!res.ok) return [];
  const data = (await res.json()) as { employees?: EmployeeView[] };
  return data.employees ?? [];
}
