import { EmployeeForm } from "@/modules/employees/components/EmployeeForm";
import { listDepartmentOptions } from "@/modules/employees/queries";

export default async function NewEmployeePage() {
  const departments = await listDepartmentOptions();
  return <EmployeeForm mode="create" departments={departments} />;
}
