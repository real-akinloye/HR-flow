"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, Plus, Users } from "lucide-react";
import { useDevRole } from "@/components/layout/DevRoleContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import { listDepartments } from "@/modules/departments/queries";
import type { DepartmentView } from "@/types";

function DepartmentTreeNode({
  dept,
  allDepartments,
  depth,
}: {
  dept: DepartmentView;
  allDepartments: DepartmentView[];
  depth: number;
}) {
  const [expanded, setExpanded] = React.useState(true);
  const children = allDepartments.filter((d) => d.parentId === dept.id);

  return (
    <div className="space-y-2">
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] bg-[color-mix(in_oklab,var(--glass)_75%,transparent)] px-4 py-3 transition-colors hover:bg-[var(--accent)]/40"
        style={{ marginLeft: `${depth * 20}px` }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {children.length > 0 ? (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={
                expanded ? `Collapse ${dept.name}` : `Expand ${dept.name}`
              }
              className="rounded-[6px] p-1 text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
            >
              {expanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          ) : (
            <span className="w-6 shrink-0" />
          )}
          <span className="hr-avatar">
            {dept.name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <Link
              href={`/departments/${dept.id}`}
              className="text-sm font-bold text-[var(--foreground)] hover:text-[var(--copper)] hover:underline"
            >
              {dept.name}
            </Link>
            <p className="truncate text-xs text-[var(--muted-foreground)]">
              Head: {dept.headName ?? "Unassigned"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge tone="neutral">
            <Users className="mr-1 h-3 w-3" />
            {dept.memberCount} members
          </Badge>
          <Link
            href={`/departments/${dept.id}`}
            className="text-xs font-semibold text-[var(--copper)] hover:underline"
          >
            Details
          </Link>
        </div>
      </div>

      {expanded &&
        children.map((child) => (
          <DepartmentTreeNode
            key={child.id}
            dept={child}
            allDepartments={allDepartments}
            depth={depth + 1}
          />
        ))}
    </div>
  );
}

export default function DepartmentsPage() {
  const { viewer } = useDevRole();
  const [departments, setDepartments] = React.useState<DepartmentView[] | null>(
    null,
  );

  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  React.useEffect(() => {
    listDepartments().then(setDepartments);
  }, []);

  if (!isAdminOrHr) {
    return (
      <ErrorState
        title="Access Restricted"
        message="Only Admins and HR Managers can manage the department hierarchy."
      />
    );
  }

  const roots = departments?.filter((d) => d.parentId === null) ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[32px] leading-none font-extrabold text-[var(--foreground)] uppercase">
            Departments
          </h1>
          <p className="mt-2 text-[13px] text-[var(--muted-foreground)]">
            Collapsible organization hierarchy, department heads, and teams.
          </p>
        </div>
        <Link href="/departments/new">
          <Button className="rounded-[8px]">
            <Plus className="h-4 w-4" />
            New Department
          </Button>
        </Link>
      </div>

      {!departments ? (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : roots.length === 0 ? (
        <EmptyState
          title="No departments yet"
          description="Create your first top-level department to start building the hierarchy."
        />
      ) : (
        <Card>
          <CardContent className="space-y-2.5">
            {roots.map((root) => (
              <DepartmentTreeNode
                key={root.id}
                dept={root}
                allDepartments={departments}
                depth={0}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
