import { MOCK_DEPARTMENTS, MOCK_EMPLOYEES } from "@/lib/mock/data";
import type { DepartmentView, EmployeeView } from "@/types";

export async function listDepartments(): Promise<DepartmentView[]> {
  return MOCK_DEPARTMENTS;
}

export async function getDepartmentDetails(id: string): Promise<{
  department: DepartmentView | null;
  ancestors: DepartmentView[];
  children: DepartmentView[];
  members: EmployeeView[];
  allDepartments: DepartmentView[];
}> {
  const department = MOCK_DEPARTMENTS.find((d) => d.id === id) ?? null;
  if (!department) {
    return {
      department: null,
      ancestors: [],
      children: [],
      members: [],
      allDepartments: MOCK_DEPARTMENTS,
    };
  }

  const deptMap = new Map(MOCK_DEPARTMENTS.map((d) => [d.id, d]));
  const ancestors = department.ancestorIds
    .map((aid) => deptMap.get(aid))
    .filter((d): d is DepartmentView => Boolean(d));
  const children = MOCK_DEPARTMENTS.filter((d) => d.parentId === department.id);
  const members = MOCK_EMPLOYEES.filter(
    (e) => e.departmentId === department.id,
  );

  return {
    department,
    ancestors,
    children,
    members,
    allDepartments: MOCK_DEPARTMENTS,
  };
}

export async function listActiveEmployeesForHead(): Promise<EmployeeView[]> {
  return MOCK_EMPLOYEES.filter((e) => e.status === "ACTIVE");
}
