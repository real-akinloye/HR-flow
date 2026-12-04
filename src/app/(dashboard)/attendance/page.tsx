"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { useDevRole } from "@/components/layout/DevRoleContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataTable,
  EmptyState,
  Input,
  Skeleton,
  useToast,
} from "@/components/ui";
import { listAttendance } from "@/modules/attendance/queries";
import type { AttendanceView } from "@/types";

export default function AttendancePage() {
  const { viewer } = useDevRole();
  const { toast } = useToast();
  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  const [tab, setTab] = React.useState<"mine" | "team">("mine");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [rows, setRows] = React.useState<AttendanceView[] | null>(null);
  const [todayRecord, setTodayRecord] = React.useState<AttendanceView | null>(
    null,
  );
  const [toggling, setToggling] = React.useState(false);

  const todayKey = React.useMemo(
    () =>
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Lagos",
      }).format(new Date()),
    [],
  );

  React.useEffect(() => {
    let cancelled = false;
    listAttendance({
      employeeId: tab === "mine" ? viewer.id : undefined,
      from: from || undefined,
      to: to || undefined,
    }).then((data) => {
      if (cancelled) return;
      setRows(data);
      const today = data.find(
        (d) => d.employeeId === viewer.id && d.day === todayKey,
      );
      if (tab === "mine") setTodayRecord(today ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [viewer.id, tab, from, to, todayKey]);

  async function handleClockToggle() {
    if (toggling) return;
    setToggling(true);
    try {
      if (!todayRecord) {
        const res = await fetch("/api/attendance/clock-in", { method: "POST" });
        const data = (await res.json()) as {
          attendance?: AttendanceView;
          error?: string;
        };
        if (!res.ok || !data.attendance) {
          toast(data.error ?? "Unable to clock in.", "error");
          return;
        }
        setTodayRecord(data.attendance);
        setRows((prev) =>
          prev ? [data.attendance!, ...prev] : [data.attendance!],
        );
        toast("Clocked in for today (Africa/Lagos).", "success");
      } else if (!todayRecord.clockOut) {
        const res = await fetch("/api/attendance/clock-out", {
          method: "POST",
        });
        const data = (await res.json()) as {
          attendance?: AttendanceView;
          error?: string;
        };
        if (!res.ok || !data.attendance) {
          toast(data.error ?? "Unable to clock out.", "error");
          return;
        }
        setTodayRecord(data.attendance);
        setRows((prev) =>
          prev
            ? prev.map((r) =>
                r.id === data.attendance!.id ? data.attendance! : r,
              )
            : [data.attendance!],
        );
        toast("Clocked out for today.", "success");
      }
    } catch {
      toast("Network error while updating attendance.", "error");
    } finally {
      setToggling(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-[32px] leading-none font-extrabold text-[var(--foreground)] uppercase">
          Attendance
        </h1>
        <p className="mt-2 text-[13px] text-[var(--muted-foreground)]">
          Daily check-in &amp; history in Africa/Lagos timezone.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today — {todayKey} (Africa/Lagos)</CardTitle>
          <CardDescription>
            {todayRecord
              ? todayRecord.clockOut
                ? `Completed shift (${todayRecord.clockIn.slice(11, 16)} – ${todayRecord.clockOut.slice(11, 16)} UTC)`
                : `Clocked in at ${todayRecord.clockIn.slice(11, 16)} UTC`
              : "You have not clocked in today."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Badge
            tone={
              !todayRecord
                ? "neutral"
                : todayRecord.clockOut
                  ? "success"
                  : "warning"
            }
          >
            {!todayRecord
              ? "Not Clocked In"
              : todayRecord.clockOut
                ? "Clocked Out"
                : "Active Shift"}
          </Badge>
          <Button
            size="lg"
            variant={todayRecord && !todayRecord.clockOut ? "secondary" : "primary"}
            disabled={Boolean(todayRecord?.clockOut)}
            onClick={handleClockToggle}
            className="w-full rounded-[8px] sm:w-auto"
          >
            <Clock className="h-4 w-4" />
            {!todayRecord
              ? "Clock In Now"
              : !todayRecord.clockOut
                ? "Clock Out Now"
                : "Shift Completed"}
          </Button>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={tab === "mine" ? "primary" : "outline"}
            onClick={() => setTab("mine")}
          >
            My History
          </Button>
          {isAdminOrHr && (
            <Button
              size="sm"
              variant={tab === "team" ? "primary" : "outline"}
              onClick={() => setTab("team")}
            >
              Team Attendance
            </Button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Input
            label="From"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
          <Input
            label="To"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
      </div>

      {!rows ? (
        <Skeleton className="h-40 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No attendance records"
          description="No check-ins found for the selected date range."
        />
      ) : (
        <DataTable
          caption="Attendance history"
          rows={rows}
          getRowKey={(r) => r.id}
          columns={[
            ...(tab === "team"
              ? [
                  {
                    key: "employee",
                    header: "Employee",
                    render: (r: AttendanceView) => r.employeeName,
                  },
                ]
              : []),
            {
              key: "day",
              header: "Day",
              render: (r) => r.day,
            },
            {
              key: "clockIn",
              header: "Clock In",
              render: (r) => r.clockIn.slice(11, 16),
            },
            {
              key: "clockOut",
              header: "Clock Out",
              render: (r) =>
                r.clockOut ? (
                  r.clockOut.slice(11, 16)
                ) : (
                  <Badge tone="warning">Open</Badge>
                ),
            },
          ]}
        />
      )}
    </div>
  );
}
