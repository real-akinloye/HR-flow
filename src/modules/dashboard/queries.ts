import {
  MOCK_ACTIVITY_LOGS,
  MOCK_ATTENDANCE,
  MOCK_CONVERSATIONS,
  MOCK_DEPARTMENTS,
  MOCK_EMPLOYEES,
  MOCK_LEAVE_REQUESTS,
} from "@/lib/mock/data";
import { canViewConversation } from "@/lib/permissions/visibility";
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

export async function getDashboardData(
  viewer: CurrentViewer,
): Promise<DashboardData> {
  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  const deptMap = new Map(MOCK_DEPARTMENTS.map((d) => [d.id, d]));

  const accessibleConversations = MOCK_CONVERSATIONS.filter((c) =>
    canViewConversation(
      {
        id: viewer.id,
        departmentId: viewer.departmentId,
        headedIds: viewer.headedIds,
      },
      {
        type: c.type,
        employeeIds: c.employeeIds,
        departments: c.departmentIds.map((id) => ({
          id,
          ancestorIds: deptMap.get(id)?.ancestorIds ?? [],
        })),
      },
    ),
  );

  if (isAdminOrHr) {
    const activeEmployees = MOCK_EMPLOYEES.filter(
      (e) => e.status !== "DEACTIVATED",
    );
    const todayAttendance = MOCK_ATTENDANCE.filter(
      (a) => a.day === "2026-12-04",
    );
    const notClockedOut = todayAttendance.filter((a) => a.clockOut === null);
    const pendingLeave = MOCK_LEAVE_REQUESTS.filter(
      (l) => l.status === "PENDING",
    );

    return {
      stats: [
        {
          label: "Total Employees",
          value: String(activeEmployees.length),
          hint: `${MOCK_DEPARTMENTS.length} departments`,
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
        { day: "Mon", present: 4, total: 5 },
        { day: "Tue", present: 5, total: 5 },
        { day: "Wed", present: 4, total: 5 },
        { day: "Thu", present: 4, total: 5 },
        { day: "Fri", present: 3, total: 5 },
      ],
      recentActivity: MOCK_ACTIVITY_LOGS,
      recentMessages: accessibleConversations,
    };
  }

  const myAttendance = MOCK_ATTENDANCE.filter(
    (a) => a.employeeId === viewer.id,
  );
  const myToday = myAttendance.find((a) => a.day === "2026-12-04");
  const myLeaves = MOCK_LEAVE_REQUESTS.filter(
    (l) => l.requesterId === viewer.id,
  );
  const myPending = myLeaves.filter((l) => l.status === "PENDING");

  return {
    stats: [
      {
        label: "Today Status",
        value: myToday ? (myToday.clockOut ? "Completed" : "Clocked In") : "Not In",
        hint: "Africa/Lagos",
      },
      {
        label: "My Attendance",
        value: String(myAttendance.length),
        hint: "Recent days logged",
      },
      {
        label: "Pending Leave",
        value: String(myPending.length),
        hint: `${myLeaves.length} total requests`,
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
