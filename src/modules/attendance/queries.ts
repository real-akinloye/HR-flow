import { MOCK_ATTENDANCE } from "@/lib/mock/data";
import type { AttendanceView } from "@/types";

export async function listAttendance(filters?: {
  employeeId?: string;
  from?: string;
  to?: string;
}): Promise<AttendanceView[]> {
  let rows = [...MOCK_ATTENDANCE];
  if (filters?.employeeId) {
    rows = rows.filter((r) => r.employeeId === filters.employeeId);
  }
  if (filters?.from) {
    rows = rows.filter((r) => r.day >= filters.from!);
  }
  if (filters?.to) {
    rows = rows.filter((r) => r.day <= filters.to!);
  }
  return rows;
}
