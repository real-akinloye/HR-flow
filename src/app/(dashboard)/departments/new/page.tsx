import { DepartmentForm } from "@/modules/departments/components/DepartmentForm";
import {
  listActiveEmployeesForHead,
  listDepartments,
} from "@/modules/departments/queries";

export default async function NewDepartmentPage() {
  const [departments, activeEmployees] = await Promise.all([
    listDepartments(),
    listActiveEmployeesForHead(),
  ]);

  return (
    <DepartmentForm
      mode="create"
      departments={departments}
      activeEmployees={activeEmployees}
    />
  );
}
