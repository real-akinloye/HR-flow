import type { AttendanceView } from "@/types";

export async function listAttendance(filters?: {
  employeeId?: string;
  from?: string;
  to?: string;
}): Promise<AttendanceView[]> {
  const params = new URLSearchParams();
  if (filters?.employeeId) params.set("employeeId", filters.employeeId);
  if (filters?.from) params.set("from", filters.from);
  if (filters?.to) params.set("to", filters.to);

  const qs = params.toString();
  const res = await fetch(`/api/attendance${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { attendance?: AttendanceView[] };
  return data.attendance ?? [];
}
