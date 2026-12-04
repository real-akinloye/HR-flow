import { ErrorState } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { DepartmentForm } from "@/modules/departments/components/DepartmentForm";
import {
  getDepartmentDetailsDb,
  listDepartmentsDb,
} from "@/modules/departments/service";
import { listEmployeesDb } from "@/modules/employees/service";

export default async function EditDepartmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireUser();
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    return (
      <ErrorState
        title="Access Restricted"
        message="Only Admins and HR Managers can edit departments."
      />
    );
  }

  const { id } = await params;
  const [details, allDepartments, activeEmployees] = await Promise.all([
    getDepartmentDetailsDb(viewer, id).catch(() => null),
    listDepartmentsDb(),
    listEmployeesDb(viewer, { status: "ACTIVE" }),
  ]);

  if (!details?.department) {
    return (
      <ErrorState
        title="Department not found"
        message="Cannot edit a department that does not exist."
      />
    );
  }

  return (
    <DepartmentForm
      mode="edit"
      initialDepartment={details.department}
      departments={allDepartments}
      activeEmployees={activeEmployees}
    />
  );
}
