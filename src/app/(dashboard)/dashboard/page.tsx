"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Plus,
  UsersRound,
} from "lucide-react";
import { useDevRole } from "@/components/layout/DevRoleContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardSkeleton,
  EmptyState,
} from "@/components/ui";
import {
  getDashboardData,
  type DashboardData,
} from "@/modules/dashboard/queries";

const STAT_ICONS = [UsersRound, ArrowUpRight, ArrowDownRight, CalendarDays];

export default function DashboardPage() {
  const { viewer } = useDevRole();
  const [data, setData] = React.useState<DashboardData | null>(null);
  const [hoveredDay, setHoveredDay] = React.useState<string | null>(null);

  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  React.useEffect(() => {
    let cancelled = false;
    getDashboardData(viewer).then((res) => {
      if (!cancelled) setData(res);
    });
    return () => {
      cancelled = true;
    };
  }, [viewer]);

  const weeklyAvg = React.useMemo(() => {
    if (!data || data.attendanceTrend.length === 0) return 0;
    const sum = data.attendanceTrend.reduce((acc, p) => {
      return acc + (p.total > 0 ? (p.present / p.total) * 100 : 0);
    }, 0);
    return Math.round(sum / data.attendanceTrend.length);
  }, [data]);

  return (
    <div className="space-y-6">
      {/* Rounded Dashboard Header */}
      <div className="hr-glass flex flex-col gap-4 rounded-[10px] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-[32px] leading-none font-extrabold tracking-normal text-[var(--foreground)] uppercase sm:text-[36px]">
            {isAdminOrHr ? "People, in focus." : `Welcome, ${viewer.fullName}.`}
          </h1>
          <p className="mt-2 text-[13px] text-[var(--muted-foreground)]">
            Your people operations overview for Friday, December 4.
          </p>
        </div>
        {isAdminOrHr ? (
          <Link href="/employees/new">
            <Button className="rounded-[8px]">
              <Plus size={15} />
              Add employee
            </Button>
          </Link>
        ) : (
          <Link href="/leave/new">
            <Button className="rounded-[8px]">
              <Plus size={15} />
              Request leave
            </Button>
          </Link>
        )}
      </div>

      {/* 4 Rounded KPI Stat Cards */}
      {!data ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {data.stats.map((stat, idx) => {
            const Icon = STAT_ICONS[idx % STAT_ICONS.length] ?? UsersRound;
            return (
              <div key={stat.label} className="hr-glass hr-stat-card">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[var(--muted-foreground)]">
                    {stat.label}
                  </span>
                  <Icon
                    size={16}
                    className="text-[var(--copper)]"
                    aria-hidden="true"
                  />
                </div>
                <div className="font-display mt-3 text-[36px] leading-none font-bold text-[var(--foreground)] tabular-nums">
                  {stat.value}
                </div>
                <div className="mt-2.5 text-[10px] text-[var(--muted-foreground)]">
                  {stat.hint}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Improved Attendance Pulse Chart + Recent Activity */}
      {data && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.55fr_1fr]">
          <Card>
            <CardContent className="p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--foreground)] uppercase">
                    Attendance Pulse
                  </h2>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Team attendance over the current work week · {weeklyAvg}% avg
                  </p>
                </div>
                <Badge tone="neutral">This week</Badge>
              </div>

              <div className="relative mt-4">
                {/* Dashed reference gridlines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between"
                >
                  {["100%", "50%", "0%"].map((label) => (
                    <div key={label} className="flex items-center gap-2">
                      <span className="w-8 text-right text-[10px] text-[var(--muted-foreground)]/70">
                        {label}
                      </span>
                      <div className="h-px flex-1 border-b border-dashed border-[var(--border)]/70" />
                    </div>
                  ))}
                </div>

                {/* Grouped Bars */}
                <div className="relative z-10 grid h-[210px] grid-cols-5 items-end gap-2 pl-10">
                  {data.attendanceTrend.map((point) => {
                    const presentPct =
                      point.total > 0
                        ? Math.round((point.present / point.total) * 100)
                        : 0;
                    const onLeaveCount = Math.max(0, point.total - point.present);
                    const leavePct =
                      point.total > 0
                        ? Math.round((onLeaveCount / point.total) * 100)
                        : 0;
                    const isHovered = hoveredDay === point.day;

                    return (
                      <button
                        key={point.day}
                        type="button"
                        onMouseEnter={() => setHoveredDay(point.day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        onFocus={() => setHoveredDay(point.day)}
                        onBlur={() => setHoveredDay(null)}
                        aria-label={`${point.day}: ${point.present} present, ${onLeaveCount} away (${presentPct}%)`}
                        className="group relative flex h-full flex-col justify-end gap-2 rounded-[6px] px-1 text-center transition-colors hover:bg-[var(--accent)]/25 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ring)]"
                      >
                        {isHovered && (
                          <div className="hr-glass pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2 rounded-[6px] bg-[var(--popover)] px-2.5 py-1.5 text-[10px] whitespace-nowrap">
                            <span className="font-bold text-[var(--copper)]">
                              {presentPct}%
                            </span>{" "}
                            · {point.present} in / {onLeaveCount} away
                          </div>
                        )}
                        <div className="flex h-[160px] items-end justify-center gap-1.5">
                          <div
                            className="hr-chart-bar group-hover:brightness-110"
                            style={{ height: `${Math.max(8, presentPct)}%` }}
                          />
                          <div
                            className="hr-chart-bar hr-chart-bar--secondary group-hover:brightness-110"
                            style={{ height: `${Math.max(6, leavePct)}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">
                          {point.day}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)]/60 pt-3 text-[11px] text-[var(--muted-foreground)]">
                <div className="flex items-center gap-5">
                  <span className="flex items-center gap-2">
                    <span className="inline-block size-2.5 rounded-[2px] bg-[var(--copper)]" />
                    Present
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="inline-block size-2.5 rounded-[2px] bg-[var(--moss)]" />
                    On leave / away
                  </span>
                </div>
                <span className="text-[10px]">Hover a day for breakdown</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--foreground)] uppercase">
                    Recent Activity
                  </h2>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Audited movement across HRFlow
                  </p>
                </div>
                <Link
                  href="/activity"
                  className="text-xs font-medium text-[var(--foreground)] hover:text-[var(--copper)]"
                >
                  View all
                </Link>
              </div>

              {data.recentActivity.length === 0 ? (
                <EmptyState
                  title="No recent activity"
                  description="Your logged actions will appear here."
                />
              ) : (
                <ul className="grid gap-4">
                  {data.recentActivity.map((log) => (
                    <li key={log.id} className="flex items-start gap-2.5">
                      <span className="hr-activity-dot" aria-hidden="true" />
                      <div>
                        <p className="text-xs leading-snug text-[var(--foreground)]">
                          <strong>{log.actorName}</strong>{" "}
                          {log.action.toLowerCase().replaceAll("_", " ")} (
                          {log.entity})
                        </p>
                        <p className="mt-1 text-[10px] text-[var(--muted-foreground)]">
                          {log.createdAt.slice(0, 10)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Messages (Privacy-Filtered) */}
      {data && (
        <Card>
          <CardContent className="p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--foreground)] uppercase">
                  Recent Messages
                </h2>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  Only conversations you are permitted to view
                </p>
              </div>
              <Link
                href="/messages"
                className="text-xs font-medium text-[var(--foreground)] hover:text-[var(--copper)]"
              >
                Open inbox
              </Link>
            </div>

            {data.recentMessages.length === 0 ? (
              <EmptyState
                title="No accessible messages"
                description="Start a direct or department conversation."
              />
            ) : (
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                {data.recentMessages.map((conv) => (
                  <Link
                    key={conv.id}
                    href={`/messages/${conv.id}`}
                    className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--border)] bg-[color-mix(in_oklab,var(--glass)_70%,transparent)] px-4 py-3 transition-colors hover:bg-[var(--accent)]/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[var(--foreground)]">
                        {conv.title}
                      </p>
                      <p className="mt-1 truncate text-[11px] text-[var(--muted-foreground)]">
                        {conv.lastMessagePreview}
                      </p>
                    </div>
                    <Badge tone={conv.type === "DIRECT" ? "neutral" : "info"}>
                      {conv.type === "DIRECT" ? "Private" : "Department"}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
