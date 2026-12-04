import { MOCK_ACTIVITY_LOGS } from "@/lib/mock/data";
import type { ActivityLogView, CurrentViewer } from "@/types";

export async function listActivityLogs(
  viewer: CurrentViewer,
  filters?: { search?: string; entity?: string },
): Promise<ActivityLogView[]> {
  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  let logs = isAdminOrHr
    ? [...MOCK_ACTIVITY_LOGS]
    : MOCK_ACTIVITY_LOGS.filter((l) => l.actorId === viewer.id);

  if (filters?.entity) {
    logs = logs.filter((l) => l.entity === filters.entity);
  }

  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    logs = logs.filter(
      (l) =>
        l.actorName.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.entity.toLowerCase().includes(q),
    );
  }

  return logs;
}
