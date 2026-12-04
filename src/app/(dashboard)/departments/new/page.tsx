import { ErrorState } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { DepartmentForm } from "@/modules/departments/components/DepartmentForm";
import { listDepartmentsDb } from "@/modules/departments/service";
import { listEmployeesDb } from "@/modules/employees/service";

export default async function NewDepartmentPage() {
  const viewer = await requireUser();
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    return (
      <ErrorState
        title="Access Restricted"
        message="Only Admins and HR Managers can create departments."
      />
    );
  }

  const [departments, activeEmployees] = await Promise.all([
    listDepartmentsDb(),
    listEmployeesDb(viewer, { status: "ACTIVE" }),
  ]);

  return (
    <DepartmentForm
      mode="create"
      departments={departments}
      activeEmployees={activeEmployees}
    />
  );
}
