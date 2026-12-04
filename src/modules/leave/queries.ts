import type { LeaveRequestView } from "@/types";

export async function listLeaveRequests(filters?: {
  requesterId?: string;
  status?: string;
}): Promise<LeaveRequestView[]> {
  const params = new URLSearchParams();
  if (filters?.requesterId) params.set("requesterId", filters.requesterId);
  if (filters?.status) params.set("status", filters.status);

  const qs = params.toString();
  const res = await fetch(`/api/leave${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { leaveRequests?: LeaveRequestView[] };
  return data.leaveRequests ?? [];
}

export async function getLeaveRequestById(
  id: string,
): Promise<LeaveRequestView | null> {
  const res = await fetch(`/api/leave/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { leaveRequest?: LeaveRequestView | null };
  return data.leaveRequest ?? null;
}
