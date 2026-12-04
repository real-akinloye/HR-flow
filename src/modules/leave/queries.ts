import { MOCK_LEAVE_REQUESTS } from "@/lib/mock/data";
import type { LeaveRequestView } from "@/types";

export async function listLeaveRequests(filters?: {
  requesterId?: string;
  status?: string;
}): Promise<LeaveRequestView[]> {
  let rows = [...MOCK_LEAVE_REQUESTS];
  if (filters?.requesterId) {
    rows = rows.filter((r) => r.requesterId === filters.requesterId);
  }
  if (filters?.status) {
    rows = rows.filter((r) => r.status === filters.status);
  }
  return rows;
}

export async function getLeaveRequestById(
  id: string,
): Promise<LeaveRequestView | null> {
  return MOCK_LEAVE_REQUESTS.find((r) => r.id === id) ?? null;
}
