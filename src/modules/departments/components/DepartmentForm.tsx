"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { canMoveDepartment } from "@/lib/permissions/visibility";
import { departmentFormSchema } from "@/modules/departments/schemas";
import type { DepartmentView, EmployeeView } from "@/types";

export function DepartmentForm({
  mode,
  initialDepartment,
  departments,
  activeEmployees,
}: {
  mode: "create" | "edit";
  initialDepartment?: DepartmentView | null;
  departments: DepartmentView[];
  activeEmployees: EmployeeView[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [name, setName] = React.useState(initialDepartment?.name ?? "");
  const [description, setDescription] = React.useState(
    initialDepartment?.description ?? "",
  );
  const [parentId, setParentId] = React.useState(
    initialDepartment?.parentId ?? "",
  );
  const [headId, setHeadId] = React.useState(initialDepartment?.headId ?? "");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);

  const validParents = departments.filter((d) => {
    if (mode === "create" || !initialDepartment) return true;
    return canMoveDepartment(initialDepartment.id, {
      id: d.id,
      ancestorIds: d.ancestorIds,
    });
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = departmentFormSchema.safeParse({
      name,
      description,
      parentId: parentId || null,
      headId: headId || null,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    await new Promise((r) => setTimeout(r, 350));
    setSaving(false);

    toast(
      mode === "create" ? `Created ${name}.` : `Updated ${name}.`,
      "success",
    );
    router.push(
      mode === "edit" && initialDepartment
        ? `/departments/${initialDepartment.id}`
        : "/departments",
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {mode === "create" ? "Create Department" : "Edit Department"}
        </CardTitle>
        <CardDescription>
          {mode === "create"
            ? "Create a new department and place it in the organization hierarchy."
            : "Update department details or assign an active employee as department head."}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          <Input
            label="Department Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            required
          />
          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={errors.description}
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Parent Department"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              options={[
                { value: "", label: "Top-level (No parent)" },
                ...validParents.map((d) => ({ value: d.id, label: d.name })),
              ]}
            />
            <Select
              label="Department Head (Active Employees)"
              value={headId}
              onChange={(e) => setHeadId(e.target.value)}
              options={[
                { value: "", label: "No head assigned" },
                ...activeEmployees.map((emp) => ({
                  value: emp.id,
                  label: `${emp.fullName} — ${emp.position}`,
                })),
              ]}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Link href="/departments">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" loading={saving}>
            {mode === "create" ? "Create Department" : "Save Changes"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
