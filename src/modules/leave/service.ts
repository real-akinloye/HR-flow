import { ApiError } from "@/lib/auth/api";
import { prisma } from "@/lib/db/prisma";
import {
  leaveRejectSchema,
  leaveRequestSchema,
} from "@/modules/leave/schemas";
import type { CurrentViewer, LeaveRequestView } from "@/types";

type LeaveRow = {
  id: string;
  requesterId: string;
  requester: { fullName: string; department: { name: string } | null };
  type: LeaveRequestView["type"];
  startDate: Date;
  endDate: Date;
  reason: string;
  status: LeaveRequestView["status"];
  reviewerId: string | null;
  reviewer: { fullName: string } | null;
  reviewNote: string | null;
  reviewedAt: Date | null;
  submittedAt: Date;
};

function toLeaveView(r: LeaveRow): LeaveRequestView {
  return {
    id: r.id,
    requesterId: r.requesterId,
    requesterName: r.requester.fullName,
    requesterDepartmentName: r.requester.department?.name ?? null,
    type: r.type,
    startDate: r.startDate.toISOString(),
    endDate: r.endDate.toISOString(),
    reason: r.reason,
    status: r.status,
    reviewerId: r.reviewerId,
    reviewerName: r.reviewer?.fullName ?? null,
    reviewNote: r.reviewNote,
    reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : null,
    submittedAt: r.submittedAt.toISOString(),
  };
}

const LEAVE_INCLUDE = {
  requester: {
    select: { fullName: true, department: { select: { name: true } } },
  },
  reviewer: { select: { fullName: true } },
} as const;

export async function listLeaveRequestsDb(
  viewer: CurrentViewer,
  filters?: { requesterId?: string; status?: string },
): Promise<LeaveRequestView[]> {
  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  const rows = await prisma.leaveRequest.findMany({
    where: {
      ...(isAdminOrHr
        ? filters?.requesterId
          ? { requesterId: filters.requesterId }
          : {}
        : { requesterId: viewer.id }),
      ...(filters?.status
        ? { status: filters.status as LeaveRequestView["status"] }
        : {}),
    },
    include: LEAVE_INCLUDE,
    orderBy: { submittedAt: "desc" },
  });

  return rows.map(toLeaveView);
}

export async function getLeaveRequestByIdDb(
  viewer: CurrentViewer,
  id: string,
): Promise<LeaveRequestView> {
  const row = await prisma.leaveRequest.findUnique({
    where: { id },
    include: LEAVE_INCLUDE,
  });
  if (!row) {
    throw new ApiError(404, "Leave request not found.");
  }

  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";
  if (!isAdminOrHr && row.requesterId !== viewer.id) {
    throw new ApiError(403, "Forbidden: you can only view your own leave.");
  }

  return toLeaveView(row);
}

export async function submitLeaveDb(
  viewer: CurrentViewer,
  rawInput: unknown,
): Promise<LeaveRequestView> {
  const parsed = leaveRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ApiError(
      400,
      parsed.error.issues[0]?.message ?? "Invalid leave request.",
    );
  }

  const startDate = new Date(parsed.data.startDate);
  const endDate = new Date(parsed.data.endDate);

  const created = await prisma.$transaction(async (tx) => {
    const emp = await tx.employee.findUnique({
      where: { id: viewer.id },
      select: { id: true, leaveVersion: true },
    });
    if (!emp) {
      throw new ApiError(404, "Employee not found.");
    }

    const versionBump = await tx.employee.updateMany({
      where: { id: viewer.id, leaveVersion: emp.leaveVersion },
      data: { leaveVersion: { increment: 1 } },
    });
    if (versionBump.count !== 1) {
      throw new ApiError(
        409,
        "Concurrent leave submission detected. Please retry.",
      );
    }

    const overlap = await tx.leaveRequest.findFirst({
      where: {
        requesterId: viewer.id,
        status: { in: ["PENDING", "APPROVED"] },
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
      select: { id: true },
    });

    if (overlap) {
      throw new ApiError(
        409,
        "You already have a pending or approved leave request overlapping these dates.",
      );
    }

    const leave = await tx.leaveRequest.create({
      data: {
        requesterId: viewer.id,
        type: parsed.data.type,
        startDate,
        endDate,
        reason: parsed.data.reason,
        status: "PENDING",
      },
      include: LEAVE_INCLUDE,
    });

    await tx.activityLog.create({
      data: {
        actorId: viewer.id,
        action: "SUBMITTED_LEAVE",
        entity: "LeaveRequest",
        entityId: leave.id,
      },
    });

    return leave;
  }, { maxWait: 10000, timeout: 20000 });

  return toLeaveView(created);
}

export async function reviewLeaveDb(
  viewer: CurrentViewer,
  leaveId: string,
  decision: "APPROVED" | "REJECTED",
  reviewNote?: string,
): Promise<LeaveRequestView> {
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    throw new ApiError(403, "Forbidden: Admin or HR Manager role required.");
  }

  if (decision === "REJECTED") {
    const parsedNote = leaveRejectSchema.safeParse({ reviewNote });
    if (!parsedNote.success) {
      throw new ApiError(
        400,
        parsedNote.error.issues[0]?.message ?? "Rejection note is required.",
      );
    }
  }

  const existing = await prisma.leaveRequest.findUnique({
    where: { id: leaveId },
    select: { id: true, requesterId: true, status: true },
  });
  if (!existing) {
    throw new ApiError(404, "Leave request not found.");
  }

  if (existing.requesterId === viewer.id) {
    throw new ApiError(
      403,
      "Forbidden: you cannot approve or reject your own leave request.",
    );
  }

  if (existing.status !== "PENDING") {
    throw new ApiError(
      400,
      "Only PENDING leave requests can be approved or rejected.",
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.leaveRequest.updateMany({
      where: { id: leaveId, status: "PENDING" },
      data: {
        status: decision,
        reviewerId: viewer.id,
        reviewNote: reviewNote?.trim() || null,
        reviewedAt: new Date(),
      },
    });

    if (result.count !== 1) {
      throw new ApiError(409, "Leave request was already reviewed.");
    }

    await tx.activityLog.create({
      data: {
        actorId: viewer.id,
        action: decision === "APPROVED" ? "APPROVED_LEAVE" : "REJECTED_LEAVE",
        entity: "LeaveRequest",
        entityId: leaveId,
      },
    });

    return tx.leaveRequest.findUniqueOrThrow({
      where: { id: leaveId },
      include: LEAVE_INCLUDE,
    });
  }, { maxWait: 10000, timeout: 20000 });

  return toLeaveView(updated);
}
