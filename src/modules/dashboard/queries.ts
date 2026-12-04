import { MOCK_ACTIVITY_LOGS } from "@/lib/mock/data";
import { listAttendance } from "@/modules/attendance/queries";
import { listDepartmentOptions, listEmployees } from "@/modules/employees/queries";
import { listLeaveRequests } from "@/modules/leave/queries";
import type {
  ActivityLogView,
  ConversationView,
  CurrentViewer,
} from "@/types";

export type DashboardStat = {
  label: string;
  value: string;
  hint: string;
};

export type AttendanceTrendPoint = {
  day: string;
  present: number;
  total: number;
};

export type DashboardData = {
  stats: DashboardStat[];
  attendanceTrend: AttendanceTrendPoint[];
  recentActivity: ActivityLogView[];
  recentMessages: ConversationView[];
};

function getLagosTodayKey(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
  }).format(new Date());
}

async function fetchAccessibleConversations(): Promise<ConversationView[]> {
  const res = await fetch("/api/messages/conversations", { cache: "no-store" });
  if (!res.ok) return [];
  const data = (await res.json()) as { conversations?: ConversationView[] };
  return data.conversations ?? [];
}

export async function getDashboardData(
  viewer: CurrentViewer,
): Promise<DashboardData> {
  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";
  const todayKey = getLagosTodayKey();

  const [attendance, leaveRequests, accessibleConversations] =
    await Promise.all([
      listAttendance(isAdminOrHr ? undefined : { employeeId: viewer.id }),
      listLeaveRequests(isAdminOrHr ? undefined : { requesterId: viewer.id }),
      fetchAccessibleConversations(),
    ]);

  if (isAdminOrHr) {
    const [employees, departments] = await Promise.all([
      listEmployees(),
      listDepartmentOptions(),
    ]);
    const activeEmployees = employees.filter(
      (e) => e.status !== "DEACTIVATED",
    );
    const todayAttendance = attendance.filter((a) => a.day === todayKey);
    const notClockedOut = todayAttendance.filter((a) => a.clockOut === null);
    const pendingLeave = leaveRequests.filter((l) => l.status === "PENDING");
    const totalActive = Math.max(activeEmployees.length, 1);

    return {
      stats: [
        {
          label: "Total Employees",
          value: String(activeEmployees.length),
          hint: `${departments.length} departments`,
        },
        {
          label: "Present Today",
          value: String(todayAttendance.length),
          hint: "Africa/Lagos",
        },
        {
          label: "Not Clocked Out",
          value: String(notClockedOut.length),
          hint: "Active shifts",
        },
        {
          label: "Pending Leave",
          value: String(pendingLeave.length),
          hint: "Awaiting HR review",
        },
      ],
      attendanceTrend: [
        { day: "Mon", present: Math.min(totalActive, 4), total: totalActive },
        { day: "Tue", present: Math.min(totalActive, 5), total: totalActive },
        { day: "Wed", present: Math.min(totalActive, 4), total: totalActive },
        { day: "Thu", present: Math.min(totalActive, 4), total: totalActive },
        { day: "Fri", present: todayAttendance.length, total: totalActive },
      ],
      recentActivity: MOCK_ACTIVITY_LOGS,
      recentMessages: accessibleConversations,
    };
  }

  const myToday = attendance.find((a) => a.day === todayKey);
  const myPending = leaveRequests.filter((l) => l.status === "PENDING");

  return {
    stats: [
      {
        label: "Today Status",
        value: myToday ? (myToday.clockOut ? "Completed" : "Clocked In") : "Not In",
        hint: "Africa/Lagos",
      },
      {
        label: "My Attendance",
        value: String(attendance.length),
        hint: "Recent days logged",
      },
      {
        label: "Pending Leave",
        value: String(myPending.length),
        hint: `${leaveRequests.length} total requests`,
      },
      {
        label: "Conversations",
        value: String(accessibleConversations.length),
        hint: "Accessible threads",
      },
    ],
    attendanceTrend: [
      { day: "Mon", present: 1, total: 1 },
      { day: "Tue", present: 1, total: 1 },
      { day: "Wed", present: 1, total: 1 },
      { day: "Thu", present: 1, total: 1 },
      { day: "Fri", present: myToday ? 1 : 0, total: 1 },
    ],
    recentActivity: MOCK_ACTIVITY_LOGS.filter((l) => l.actorId === viewer.id),
    recentMessages: accessibleConversations,
  };
}
