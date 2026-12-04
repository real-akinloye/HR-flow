export type Viewer = {
  id: string;
  departmentId: string | null;
  /** Departments this viewer heads. */
  headedIds: string[];
};

export type ConversationAccess = {
  type: "DIRECT" | "EMPLOYEE_DEPARTMENT" | "DEPARTMENT_DEPARTMENT";
  employeeIds: string[];
  /** Participating departments with their ancestor chains. */
  departments: { id: string; ancestorIds: string[] }[];
};

export function canViewConversation(v: Viewer, c: ConversationAccess): boolean {
  if (c.employeeIds.includes(v.id)) return true;
  // Private threads: no role or hierarchy override.
  if (c.type === "DIRECT") return false;

  return c.departments.some(
    (d) =>
      d.id === v.departmentId ||
      [d.id, ...d.ancestorIds].some((id) => v.headedIds.includes(id)),
  );
}

/** Only a department's own head may speak on its behalf. */
export function canSendAsDepartment(v: Viewer, departmentId: string): boolean {
  return v.headedIds.includes(departmentId);
}

/** A move is invalid if the new parent is the department or one of its descendants. */
export function canMoveDepartment(
  departmentId: string,
  newParent: { id: string; ancestorIds: string[] } | null,
): boolean {
  if (!newParent) return true;
  return newParent.id !== departmentId && !newParent.ancestorIds.includes(departmentId);
}
