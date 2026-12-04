"use client";

import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useDevRole } from "@/components/layout/DevRoleContext";
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  Skeleton,
} from "@/components/ui";
import { listLeaveRequests } from "@/modules/leave/queries";
import type { LeaveRequestView } from "@/types";

export default function LeavePage() {
  const { viewer } = useDevRole();
  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  const [tab, setTab] = React.useState<"mine" | "approvals">("mine");
  const [rows, setRows] = React.useState<LeaveRequestView[] | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    listLeaveRequests(
      tab === "mine" ? { requesterId: viewer.id } : { status: "PENDING" },
    ).then((data) => {
      if (!cancelled) setRows(data);
    });
    return () => {
      cancelled = true;
    };
  }, [tab, viewer.id]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[32px] leading-none font-extrabold text-[var(--foreground)] uppercase">
            Leave
          </h1>
          <p className="mt-2 text-[13px] text-[var(--muted-foreground)]">
            Submit time-off requests and track approval status.
          </p>
        </div>
        <Link href="/leave/new">
          <Button className="rounded-[8px]">
            <Plus className="h-4 w-4" />
            Request Leave
          </Button>
        </Link>
      </div>

      <div className="flex gap-2">
        <Button
          size="sm"
          variant={tab === "mine" ? "primary" : "outline"}
          onClick={() => setTab("mine")}
        >
          My Requests
        </Button>
        {isAdminOrHr && (
          <Button
            size="sm"
            variant={tab === "approvals" ? "primary" : "outline"}
            onClick={() => setTab("approvals")}
          >
            Approvals Queue
          </Button>
        )}
      </div>

      {!rows ? (
        <Skeleton className="h-40 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState
          title={
            tab === "mine"
              ? "No leave requests yet"
              : "No pending requests to review"
          }
          description={
            tab === "mine"
              ? "Submit a leave request when you need time off."
              : "All pending leave requests have been reviewed."
          }
        />
      ) : (
        <DataTable
          caption="Leave requests"
          rows={rows}
          getRowKey={(r) => r.id}
          columns={[
            ...(tab === "approvals"
              ? [
                  {
                    key: "requester",
                    header: "Employee",
                    render: (r: LeaveRequestView) => r.requesterName,
                  },
                ]
              : []),
            {
              key: "type",
              header: "Type",
              render: (r) => <Badge tone="neutral">{r.type}</Badge>,
            },
            {
              key: "dates",
              header: "Dates",
              render: (r) =>
                `${r.startDate.slice(0, 10)} → ${r.endDate.slice(0, 10)}`,
            },
            {
              key: "status",
              header: "Status",
              render: (r) => (
                <Badge
                  tone={
                    r.status === "APPROVED"
                      ? "success"
                      : r.status === "REJECTED"
                        ? "danger"
                        : "warning"
                  }
                >
                  {r.status}
                </Badge>
              ),
            },
            {
              key: "actions",
              header: "Details",
              render: (r) => (
                <Link
                  href={`/leave/${r.id}`}
                  className="text-xs font-semibold text-[var(--copper)] hover:underline"
                >
                  View
                </Link>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
