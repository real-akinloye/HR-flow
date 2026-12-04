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
  Dialog,
  ErrorState,
  Skeleton,
  useToast,
} from "@/components/ui";
import { getEmployeeById } from "@/modules/employees/queries";
import type { EmployeeView } from "@/types";

export default function EmployeeProfilePage() {
  const params = useParams<{ id: string }>();
  const { viewer } = useDevRole();
  const { toast } = useToast();
  const [employee, setEmployee] = React.useState<EmployeeView | null | undefined>(
    undefined,
  );
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";
  const canView = isAdminOrHr || viewer.id === params.id;

  React.useEffect(() => {
    getEmployeeById(params.id).then(setEmployee);
  }, [params.id]);

  if (!canView) {
    return (
      <ErrorState
        title="Access Restricted"
        message="You can only view your own employee profile."
      />
    );
  }

  if (employee === undefined) {
    return <Skeleton className="h-48 w-full" />;
  }

  if (!employee) {
    return (
      <ErrorState
        title="Employee not found"
        message="No employee record matches this ID."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href={isAdminOrHr ? "/employees" : "/dashboard"}
            className="text-xs font-medium text-[var(--copper)] hover:underline"
          >
            ← Back
          </Link>
          <h1 className="font-display mt-1 text-[32px] leading-none font-extrabold text-[var(--foreground)] uppercase">
            {employee.fullName}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
            {employee.position}
          </p>
        </div>
        {isAdminOrHr && (
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/employees/${employee.id}/edit`}>
              <Button variant="outline">Edit Profile</Button>
            </Link>
            {employee.status !== "DEACTIVATED" && (
              <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                Deactivate
              </Button>
            )}
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/40 p-3.5">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase">
              Email
            </p>
            <p className="mt-1 font-medium text-[var(--foreground)]">
              {employee.email}
            </p>
          </div>
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/40 p-3.5">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase">
              Phone
            </p>
            <p className="mt-1 font-medium text-[var(--foreground)]">
              {employee.phone}
            </p>
          </div>
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/40 p-3.5">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase">
              Department
            </p>
            <p className="mt-1 font-medium text-[var(--foreground)]">
              {employee.departmentName ?? "Unassigned"}
            </p>
          </div>
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/40 p-3.5">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase">
              Status &amp; Role
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <Badge
                tone={
                  employee.status === "ACTIVE"
                    ? "success"
                    : employee.status === "ON_LEAVE"
                      ? "warning"
                      : "danger"
                }
              >
                {employee.status}
              </Badge>
              <Badge tone="info">{employee.role}</Badge>
            </div>
          </div>
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/40 p-3.5">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase">
              Date Joined
            </p>
            <p className="mt-1 font-medium text-[var(--foreground)]">
              {employee.dateJoined.slice(0, 10)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Deactivate Employee"
        description={`Deactivating ${employee.fullName} will revoke all active sessions while preserving historical attendance, leave, and message records.`}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                try {
                  const res = await fetch(
                    `/api/employees/${employee.id}/deactivate`,
                    { method: "POST" },
                  );
                  const data = (await res.json()) as { error?: string };
                  if (!res.ok) {
                    toast(data.error ?? "Unable to deactivate employee.", "error");
                    return;
                  }
                  setEmployee({ ...employee, status: "DEACTIVATED" });
                  setConfirmOpen(false);
                  toast(`${employee.fullName} deactivated.`, "success");
                } catch {
                  toast("Network error while deactivating employee.", "error");
                }
              }}
            >
              Confirm Deactivation
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--muted-foreground)]">
          Are you sure you want to proceed? If this employee heads a department,
          reassign the department head afterwards.
        </p>
      </Dialog>
    </div>
  );
}
