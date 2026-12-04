import { Prisma } from "@prisma/client";
import { ApiError } from "@/lib/auth/api";
import { prisma } from "@/lib/db/prisma";
import type { AttendanceView, CurrentViewer } from "@/types";

export function getLagosDay(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export async function listAttendanceDb(
  viewer: CurrentViewer,
  filters?: { employeeId?: string; from?: string; to?: string },
): Promise<AttendanceView[]> {
  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  const targetEmployeeId = isAdminOrHr
    ? filters?.employeeId
    : viewer.id;

  const rows = await prisma.attendance.findMany({
    where: {
      ...(targetEmployeeId ? { employeeId: targetEmployeeId } : {}),
      ...(filters?.from || filters?.to
        ? {
            day: {
              ...(filters.from ? { gte: filters.from } : {}),
              ...(filters.to ? { lte: filters.to } : {}),
            },
          }
        : {}),
    },
    include: {
      employee: { select: { fullName: true } },
    },
    orderBy: [{ day: "desc" }, { clockIn: "desc" }],
  });

  return rows.map((r) => ({
    id: r.id,
    employeeId: r.employeeId,
    employeeName: r.employee.fullName,
    day: r.day,
    clockIn: r.clockIn.toISOString(),
    clockOut: r.clockOut ? r.clockOut.toISOString() : null,
  }));
}

export async function listNotClockedOutDb(
  viewer: CurrentViewer,
  day = getLagosDay(),
): Promise<AttendanceView[]> {
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    throw new ApiError(403, "Forbidden: Admin or HR Manager role required.");
  }

  const rows = await prisma.attendance.findMany({
    where: {
      day,
      OR: [{ clockOut: null }, { clockOut: { isSet: false } }],
    },
    include: {
      employee: { select: { fullName: true } },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    employeeId: r.employeeId,
    employeeName: r.employee.fullName,
    day: r.day,
    clockIn: r.clockIn.toISOString(),
    clockOut: null,
  }));
}

export async function clockInDb(viewer: CurrentViewer): Promise<AttendanceView> {
  const day = getLagosDay();
  try {
    const record = await prisma.$transaction(async (tx) => {
      const created = await tx.attendance.create({
        data: {
          employeeId: viewer.id,
          day,
          clockIn: new Date(),
        },
        include: { employee: { select: { fullName: true } } },
      });

      await tx.activityLog.create({
        data: {
          actorId: viewer.id,
          action: "CLOCKED_IN",
          entity: "Attendance",
          entityId: created.id,
        },
      });

      return created;
    }, { maxWait: 10000, timeout: 20000 });

    return {
      id: record.id,
      employeeId: record.employeeId,
      employeeName: record.employee.fullName,
      day: record.day,
      clockIn: record.clockIn.toISOString(),
      clockOut: null,
    };
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      throw new ApiError(409, "You have already clocked in today.");
    }
    throw err;
  }
}

export async function clockOutDb(viewer: CurrentViewer): Promise<AttendanceView> {
  const day = getLagosDay();

  const existing = await prisma.attendance.findFirst({
    where: {
      employeeId: viewer.id,
      day,
      OR: [{ clockOut: null }, { clockOut: { isSet: false } }],
    },
  });

  if (!existing) {
    throw new ApiError(
      400,
      "No active shift found for today to clock out from.",
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const rec = await tx.attendance.update({
      where: { id: existing.id },
      data: { clockOut: new Date() },
      include: { employee: { select: { fullName: true } } },
    });

    await tx.activityLog.create({
      data: {
        actorId: viewer.id,
        action: "CLOCKED_OUT",
        entity: "Attendance",
        entityId: rec.id,
      },
    });

    return rec;
  });

  return {
    id: updated.id,
    employeeId: updated.employeeId,
    employeeName: updated.employee.fullName,
    day: updated.day,
    clockIn: updated.clockIn.toISOString(),
    clockOut: updated.clockOut ? updated.clockOut.toISOString() : null,
  };
}
