"use client";

import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useDevRole } from "@/components/layout/DevRoleContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  DataTable,
  ErrorState,
  Input,
  NoSearchResultsState,
  Select,
  Skeleton,
} from "@/components/ui";
import {
  listDepartmentOptions,
  listEmployees,
} from "@/modules/employees/queries";
import type { DepartmentView, EmployeeView } from "@/types";

export default function EmployeesPage() {
  const { viewer } = useDevRole();
  const [employees, setEmployees] = React.useState<EmployeeView[] | null>(null);
  const [departments, setDepartments] = React.useState<DepartmentView[]>([]);
  const [search, setSearch] = React.useState("");
  const [departmentId, setDepartmentId] = React.useState("");
  const [status, setStatus] = React.useState("");

  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  React.useEffect(() => {
    listDepartmentOptions().then(setDepartments);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    listEmployees({ search, departmentId, status }).then((rows) => {
      if (!cancelled) setEmployees(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [search, departmentId, status]);

  if (!isAdminOrHr) {
    return (
      <ErrorState
        title="Access Restricted"
        message="Only Admins and HR Managers can browse the full employee directory."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[32px] leading-none font-extrabold text-[var(--foreground)] uppercase">
            Your people
          </h1>
          <p className="mt-2 text-[13px] text-[var(--muted-foreground)]">
            Directory, roles, department assignments, and account status.
          </p>
        </div>
        <Link href="/employees/new">
          <Button className="rounded-[8px]">
            <Plus className="h-4 w-4" />
            Add Employee
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            label="Search"
            placeholder="Name, email, or position..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            label="Department"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            options={[
              { value: "", label: "All departments" },
              ...departments.map((d) => ({ value: d.id, label: d.name })),
            ]}
          />
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { value: "", label: "All statuses" },
              { value: "ACTIVE", label: "Active" },
              { value: "ON_LEAVE", label: "On Leave" },
              { value: "DEACTIVATED", label: "Deactivated" },
            ]}
          />
        </CardContent>
      </Card>

      {!employees ? (
        <div className="space-y-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : employees.length === 0 ? (
        <NoSearchResultsState
          query={search}
          onClear={() => {
            setSearch("");
            setDepartmentId("");
            setStatus("");
          }}
        />
      ) : (
        <DataTable
          caption="Employees directory"
          rows={employees}
          getRowKey={(row) => row.id}
          columns={[
            {
              key: "name",
              header: "Employee",
              render: (row) => (
                <div>
                  <Link
                    href={`/employees/${row.id}`}
                    className="font-semibold text-[var(--copper)] hover:underline"
                  >
                    {row.fullName}
                  </Link>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    {row.email}
                  </p>
                </div>
              ),
            },
            {
              key: "position",
              header: "Position",
              render: (row) => row.position,
            },
            {
              key: "department",
              header: "Department",
              render: (row) => row.departmentName ?? "Unassigned",
            },
            {
              key: "role",
              header: "Role",
              render: (row) => <Badge tone="info">{row.role}</Badge>,
            },
            {
              key: "status",
              header: "Status",
              render: (row) => (
                <Badge
                  tone={
                    row.status === "ACTIVE"
                      ? "success"
                      : row.status === "ON_LEAVE"
                        ? "warning"
                        : "danger"
                  }
                >
                  {row.status}
                </Badge>
              ),
            },
            {
              key: "actions",
              header: "Actions",
              render: (row) => (
                <div className="flex items-center gap-3">
                  <Link
                    href={`/employees/${row.id}`}
                    className="text-xs font-medium text-[var(--copper)] hover:underline"
                  >
                    View
                  </Link>
                  <Link
                    href={`/employees/${row.id}/edit`}
                    className="text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:underline"
                  >
                    Edit
                  </Link>
                </div>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
