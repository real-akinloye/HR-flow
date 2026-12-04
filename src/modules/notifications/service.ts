import { prisma } from "@/lib/db/prisma";
import { listAccessibleConversationsDb } from "@/modules/messages/service";
import type { CurrentViewer } from "@/types";

export type NotificationItem = {
  id: string;
  category: "LEAVE" | "MESSAGE" | "ACTIVITY";
  title: string;
  description: string;
  href: string;
  createdAt: string;
};

export async function getNotificationsForViewer(
  viewer: CurrentViewer,
): Promise<NotificationItem[]> {
  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  const [pendingLeaves, myReviewedLeaves, conversations, activityLogs] =
    await Promise.all([
      isAdminOrHr
        ? prisma.leaveRequest.findMany({
            where: {
              status: "PENDING",
              requesterId: { not: viewer.id },
            },
            include: { requester: { select: { fullName: true } } },
            orderBy: { submittedAt: "desc" },
            take: 5,
          })
        : Promise.resolve([]),
      prisma.leaveRequest.findMany({
        where: {
          requesterId: viewer.id,
          status: { in: ["APPROVED", "REJECTED"] },
        },
        orderBy: { reviewedAt: "desc" },
        take: 4,
      }),
      listAccessibleConversationsDb(viewer),
      prisma.activityLog.findMany({
        where: isAdminOrHr ? {} : { actorId: viewer.id },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
    ]);

  const items: NotificationItem[] = [];

  for (const leave of pendingLeaves) {
    items.push({
      id: `leave-pending-${leave.id}`,
      category: "LEAVE",
      title: `Leave request from ${leave.requester.fullName}`,
      description: `${leave.type} leave awaiting review`,
      href: `/leave/${leave.id}`,
      createdAt: leave.submittedAt.toISOString(),
    });
  }

  for (const leave of myReviewedLeaves) {
    items.push({
      id: `leave-reviewed-${leave.id}`,
      category: "LEAVE",
      title: `Leave request ${leave.status.toLowerCase()}`,
      description: `${leave.type} (${leave.startDate.toISOString().slice(0, 10)})`,
      href: `/leave/${leave.id}`,
      createdAt: (leave.reviewedAt ?? leave.submittedAt).toISOString(),
    });
  }

  for (const conv of conversations.slice(0, 4)) {
    items.push({
      id: `msg-${conv.id}-${conv.lastMessageAt}`,
      category: "MESSAGE",
      title: conv.title,
      description: conv.lastMessagePreview || "New conversation activity",
      href: `/messages/${conv.id}`,
      createdAt: conv.lastMessageAt,
    });
  }

  for (const log of activityLogs) {
    items.push({
      id: `act-${log.id}`,
      category: "ACTIVITY",
      title: log.action.replaceAll("_", " "),
      description: `${log.entity} updated`,
      href: "/activity",
      createdAt: log.createdAt.toISOString(),
    });
  }

  items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return items.slice(0, 12);
}
