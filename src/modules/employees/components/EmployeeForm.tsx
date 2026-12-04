"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDevRole } from "@/components/layout/DevRoleContext";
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
  SuccessBanner,
  useToast,
} from "@/components/ui";
import { employeeFormSchema } from "@/modules/employees/schemas";
import type { DepartmentView, EmployeeView, Role } from "@/types";

export function EmployeeForm({
  mode,
  initialEmployee,
  departments,
}: {
  mode: "create" | "edit";
  initialEmployee?: EmployeeView | null;
  departments: DepartmentView[];
}) {
  const router = useRouter();
  const { viewer } = useDevRole();
  const { toast } = useToast();

  const [fullName, setFullName] = React.useState(
    initialEmployee?.fullName ?? "",
  );
  const [email, setEmail] = React.useState(initialEmployee?.email ?? "");
  const [phone, setPhone] = React.useState(initialEmployee?.phone ?? "");
  const [position, setPosition] = React.useState(
    initialEmployee?.position ?? "",
  );
  const [role, setRole] = React.useState<Role>(
    initialEmployee?.role ?? "EMPLOYEE",
  );
  const [departmentId, setDepartmentId] = React.useState<string>(
    initialEmployee?.departmentId ?? "",
  );
  const [dateJoined, setDateJoined] = React.useState(
    initialEmployee?.dateJoined.slice(0, 10) ?? "2026-12-04",
  );
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [inviteInfo, setInviteInfo] = React.useState<{
    link: string;
    emailSent: boolean;
  } | null>(null);

  const canAssignAdmin = viewer.role === "ADMIN";
  const roleOptions = [
    ...(canAssignAdmin ? [{ value: "ADMIN", label: "Admin" }] : []),
    { value: "HR_MANAGER", label: "HR Manager" },
    { value: "EMPLOYEE", label: "Employee" },
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const parsed = employeeFormSchema.safeParse({
      fullName,
      email,
      phone,
      position,
      role,
      departmentId: departmentId || null,
      dateJoined,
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
    try {
      if (mode === "create") {
        const res = await fetch("/api/employees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        const data = (await res.json()) as {
          error?: string;
          inviteLink?: string;
          emailSent?: boolean;
        };
        if (!res.ok) {
          setServerError(data.error ?? "Unable to create employee.");
          return;
        }
        setInviteInfo({
          link: data.inviteLink ?? "",
          emailSent: Boolean(data.emailSent),
        });
        toast(
          data.emailSent
            ? `Created ${fullName} and sent invite email to ${email}.`
            : `Created ${fullName} and generated invite link.`,
          "success",
        );
      } else {
        const res = await fetch(
          `/api/employees/${initialEmployee?.id ?? ""}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(parsed.data),
          },
        );
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setServerError(data.error ?? "Unable to update employee.");
          return;
        }
        toast(`Updated ${fullName}.`, "success");
        router.push(`/employees/${initialEmployee?.id ?? ""}`);
        router.refresh();
      }
    } catch {
      setServerError("Network error while saving employee.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {inviteInfo && (
        <SuccessBanner
          message={
            inviteInfo.emailSent
              ? `Invitation email sent to ${email}. Backup link: ${inviteInfo.link}`
              : `Employee created. Invite link: ${inviteInfo.link} (configure SMTP_* in .env to send automatically by email)`
          }
        />
      )}
      <Card>
        <CardHeader>
          <CardTitle>
            {mode === "create" ? "Create Employee" : "Edit Employee"}
          </CardTitle>
          <CardDescription>
            {mode === "create"
              ? "Add an employee and email an expiring activation invite link."
              : "Update employee profile, role, and department assignment."}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {serverError && (
              <div
                role="alert"
                className="rounded-[6px] border border-[color-mix(in_oklab,var(--destructive)_45%,transparent)] bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] px-3 py-2 text-xs text-[#FCA5A5] sm:col-span-2"
              >
                {serverError}
              </div>
            )}
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
              required
            />
            <Input
              label="Work Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              required
            />
            <Input
              label="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={errors.phone}
              required
            />
            <Input
              label="Position"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              error={errors.position}
              required
            />
            <Select
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              options={roleOptions}
              error={errors.role}
              hint={
                !canAssignAdmin
                  ? "HR Managers cannot create or promote Admins."
                  : undefined
              }
            />
            <Select
              label="Department"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              options={[
                { value: "", label: "Unassigned" },
                ...departments.map((d) => ({ value: d.id, label: d.name })),
              ]}
            />
            <Input
              label="Date Joined"
              type="date"
              value={dateJoined}
              onChange={(e) => setDateJoined(e.target.value)}
              error={errors.dateJoined}
              required
            />
          </CardContent>
          <CardFooter>
            <Link href="/employees">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button type="submit" loading={saving}>
              {mode === "create" ? "Create & Send Invite" : "Save Changes"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
