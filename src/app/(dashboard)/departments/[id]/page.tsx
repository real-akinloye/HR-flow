"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useDevRole } from "@/components/layout/DevRoleContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataTable,
  Dialog,
  EmptyState,
  ErrorState,
  Select,
  Skeleton,
  useToast,
} from "@/components/ui";
import { canMoveDepartment } from "@/lib/permissions/visibility";
import { getDepartmentDetails } from "@/modules/departments/queries";
import type { DepartmentView, EmployeeView } from "@/types";

export default function DepartmentDetailsPage() {
  const params = useParams<{ id: string }>();
  const { viewer } = useDevRole();
  const { toast } = useToast();

  const [state, setState] = React.useState<{
    department: DepartmentView | null;
    ancestors: DepartmentView[];
    children: DepartmentView[];
    members: EmployeeView[];
    allDepartments: DepartmentView[];
  } | null>(null);
  const [moveOpen, setMoveOpen] = React.useState(false);
  const [targetParentId, setTargetParentId] = React.useState("");

  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  React.useEffect(() => {
    getDepartmentDetails(params.id).then((res) => {
      setState(res);
      setTargetParentId(res.department?.parentId ?? "");
    });
  }, [params.id]);

  if (!isAdminOrHr) {
    return (
      <ErrorState
        title="Access Restricted"
        message="Only Admins and HR Managers can view department management details."
      />
    );
  }

  if (!state) {
    return <Skeleton className="h-56 w-full" />;
  }

  if (!state.department) {
    return (
      <ErrorState
        title="Department not found"
        message="No department matches this ID."
      />
    );
  }

  const { department, ancestors, children, members, allDepartments } = state;

  const validMoveParents = allDepartments.filter((candidate) =>
    canMoveDepartment(department.id, {
      id: candidate.id,
      ancestorIds: candidate.ancestorIds,
    }),
  );

  return (
    <div className="space-y-5">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted-foreground)]"
      >
        <Link
          href="/departments"
          className="font-medium text-[var(--copper)] hover:underline"
        >
          Departments
        </Link>
        {ancestors.map((a) => (
          <React.Fragment key={a.id}>
            <span>/</span>
            <Link href={`/departments/${a.id}`} className="hover:underline">
              {a.name}
            </Link>
          </React.Fragment>
        ))}
        <span>/</span>
        <span className="font-semibold text-[var(--foreground)]">
          {department.name}
        </span>
      </nav>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[32px] leading-none font-extrabold text-[var(--foreground)] uppercase">
            {department.name}
          </h1>
          <p className="mt-2 text-[13px] text-[var(--muted-foreground)]">
            {department.description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setMoveOpen(true)}>
            Move Department
          </Button>
          <Link href={`/departments/${department.id}/edit`}>
            <Button>Edit / Assign Head</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Department Head</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {department.headName ? (
              <p className="font-semibold text-[var(--foreground)]">
                {department.headName}
              </p>
            ) : (
              <p className="text-[var(--muted-foreground)]">No head assigned</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sub-departments ({children.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {children.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">
                No child departments
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {children.map((child) => (
                  <Link
                    key={child.id}
                    href={`/departments/${child.id}`}
                    className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/60 px-3 py-1.5 text-xs font-medium text-[var(--copper)] hover:bg-[var(--accent)]/60"
                  >
                    {child.name}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[var(--foreground)] uppercase">
          Members ({members.length})
        </h2>
        {members.length === 0 ? (
          <EmptyState
            title="No members assigned"
            description="Assign employees to this department from the Employees directory."
          />
        ) : (
          <DataTable
            caption="Department members"
            rows={members}
            getRowKey={(m) => m.id}
            columns={[
              {
                key: "name",
                header: "Name",
                render: (m) => (
                  <Link
                    href={`/employees/${m.id}`}
                    className="font-semibold text-[var(--copper)] hover:underline"
                  >
                    {m.fullName}
                  </Link>
                ),
              },
              { key: "position", header: "Position", render: (m) => m.position },
              {
                key: "status",
                header: "Status",
                render: (m) => (
                  <Badge tone={m.status === "ACTIVE" ? "success" : "warning"}>
                    {m.status}
                  </Badge>
                ),
              },
            ]}
          />
        )}
      </div>

      <Dialog
        open={moveOpen}
        onClose={() => setMoveOpen(false)}
        title={`Move ${department.name}`}
        description="Select a new parent department. Self-parenting and descendant cycles are blocked."
        footer={
          <>
            <Button variant="outline" onClick={() => setMoveOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setMoveOpen(false);
                toast(`Moved ${department.name} in hierarchy.`, "success");
              }}
            >
              Confirm Move
            </Button>
          </>
        }
      >
        <Select
          label="New Parent Department"
          value={targetParentId}
          onChange={(e) => setTargetParentId(e.target.value)}
          options={[
            { value: "", label: "Top-level (Root)" },
            ...validMoveParents.map((d) => ({ value: d.id, label: d.name })),
          ]}
        />
      </Dialog>
    </div>
  );
}
