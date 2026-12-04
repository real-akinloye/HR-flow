import { ErrorState } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { listDepartmentsDb } from "@/modules/departments/service";
import { EmployeeForm } from "@/modules/employees/components/EmployeeForm";
import { getEmployeeByIdDb } from "@/modules/employees/service";

export default async function EditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireUser();
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    return (
      <ErrorState
        title="Access Restricted"
        message="Only Admins and HR Managers can edit employee profiles."
      />
    );
  }

  const { id } = await params;
  const [employee, departments] = await Promise.all([
    getEmployeeByIdDb(viewer, id).catch(() => null),
    listDepartmentsDb(),
  ]);

  if (!employee) {
    return (
      <ErrorState
        title="Employee not found"
        message="Cannot edit an employee that does not exist."
      />
    );
  }

  return (
    <EmployeeForm
      mode="edit"
      initialEmployee={employee}
      departments={departments}
    />
  );
}
