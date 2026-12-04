import { ErrorState } from "@/components/ui";
import { EmployeeForm } from "@/modules/employees/components/EmployeeForm";
import {
  getEmployeeById,
  listDepartmentOptions,
} from "@/modules/employees/queries";

export default async function EditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [employee, departments] = await Promise.all([
    getEmployeeById(id),
    listDepartmentOptions(),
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
