import { ErrorState } from "@/components/ui";
import { DepartmentForm } from "@/modules/departments/components/DepartmentForm";
import {
  getDepartmentDetails,
  listActiveEmployeesForHead,
} from "@/modules/departments/queries";

export default async function EditDepartmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [details, activeEmployees] = await Promise.all([
    getDepartmentDetails(id),
    listActiveEmployeesForHead(),
  ]);

  if (!details.department) {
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
      departments={details.allDepartments}
      activeEmployees={activeEmployees}
    />
  );
}
