"use client";

import * as React from "react";
import Link from "next/link";
import { useDevRole } from "@/components/layout/DevRoleContext";
import {
  Badge,
  Card,
  CardContent,
  DataTable,
  EmptyState,
  Input,
  NoSearchResultsState,
  Select,
  Skeleton,
} from "@/components/ui";
import { listActivityLogs } from "@/modules/activity/queries";
import type { ActivityLogView } from "@/types";

export default function ActivityPage() {
  const { viewer } = useDevRole();
  const [logs, setLogs] = React.useState<ActivityLogView[] | null>(null);
  const [search, setSearch] = React.useState("");
  const [entity, setEntity] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    listActivityLogs(viewer, { search, entity }).then((res) => {
      if (!cancelled) setLogs(res);
    });
    return () => {
      cancelled = true;
    };
  }, [viewer, search, entity]);

  const hasFilters = Boolean(search.trim() || entity);

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/dashboard"
          className="text-xs font-medium text-[var(--copper)] hover:underline"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="font-display mt-1 text-[32px] leading-none font-extrabold text-[var(--foreground)] uppercase">
          Recent Activity
        </h1>
        <p className="mt-2 text-[13px] text-[var(--muted-foreground)]">
          Audited workspace actions across employees, departments, attendance,
          and leave.
        </p>
      </div>

      <Card>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Search"
            placeholder="Actor, action, or entity..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            label="Entity"
            value={entity}
            onChange={(e) => setEntity(e.target.value)}
            options={[
              { value: "", label: "All entities" },
              { value: "Employee", label: "Employee" },
              { value: "Department", label: "Department" },
              { value: "LeaveRequest", label: "LeaveRequest" },
              { value: "Attendance", label: "Attendance" },
            ]}
          />
        </CardContent>
      </Card>

      {!logs ? (
        <Skeleton className="h-48 w-full" />
      ) : logs.length === 0 ? (
        hasFilters ? (
          <NoSearchResultsState
            query={search}
            onClear={() => {
              setSearch("");
              setEntity("");
            }}
          />
        ) : (
          <EmptyState
            title="No activity logs yet"
            description="Audited actions will appear here as your team uses HRFlow."
          />
        )
      ) : (
        <DataTable
          caption="Workspace activity log"
          rows={logs}
          getRowKey={(l) => l.id}
          columns={[
            {
              key: "actor",
              header: "Actor",
              render: (l) => (
                <span className="font-semibold text-[var(--foreground)]">
                  {l.actorName}
                </span>
              ),
            },
            {
              key: "action",
              header: "Action",
              render: (l) => (
                <Badge tone="info">{l.action.replaceAll("_", " ")}</Badge>
              ),
            },
            {
              key: "entity",
              header: "Entity",
              render: (l) => (
                <Badge tone="neutral">
                  {l.entity} · {l.entityId}
                </Badge>
              ),
            },
            {
              key: "createdAt",
              header: "Timestamp",
              render: (l) => (
                <span className="text-[var(--muted-foreground)]">
                  {l.createdAt.slice(0, 16).replace("T", " ")}
                </span>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
