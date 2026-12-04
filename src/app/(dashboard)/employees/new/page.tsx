import { ErrorState } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { listDepartmentsDb } from "@/modules/departments/service";
import { EmployeeForm } from "@/modules/employees/components/EmployeeForm";

export default async function NewEmployeePage() {
  const viewer = await requireUser();
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    return (
      <ErrorState
        title="Access Restricted"
        message="Only Admins and HR Managers can create employees."
      />
    );
  }

  const departments = await listDepartmentsDb();
  return <EmployeeForm mode="create" departments={departments} />;
}
