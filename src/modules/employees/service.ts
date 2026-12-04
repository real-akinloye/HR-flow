import { ApiError } from "@/lib/auth/api";
import { generateOpaqueToken, hashToken } from "@/lib/auth/crypto";
import { prisma } from "@/lib/db/prisma";
import { sendInviteEmail } from "@/lib/email/mailer";
import {
  employeeFormSchema,
  type EmployeeFormInput,
} from "@/modules/employees/schemas";
import type { CurrentViewer, EmployeeView } from "@/types";

const EMPLOYEE_SAFE_SELECT = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  position: true,
  role: true,
  status: true,
  dateJoined: true,
  imageKey: true,
  departmentId: true,
  department: { select: { name: true } },
  headOf: { select: { id: true } },
  createdAt: true,
  updatedAt: true,
} as const;

type SafeEmployeeRow = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  position: string;
  role: EmployeeView["role"];
  status: EmployeeView["status"];
  dateJoined: Date;
  imageKey: string | null;
  departmentId: string | null;
  department: { name: string } | null;
  headOf: { id: string }[];
  createdAt: Date;
  updatedAt: Date;
};

function toEmployeeView(row: SafeEmployeeRow): EmployeeView {
  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    position: row.position,
    role: row.role,
    status: row.status,
    dateJoined: row.dateJoined.toISOString(),
    imageKey: row.imageKey,
    departmentId: row.departmentId,
    departmentName: row.department?.name ?? null,
    headedDepartmentIds: row.headOf.map((d) => d.id),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listEmployeesDb(
  viewer: CurrentViewer,
  filters?: {
    search?: string;
    departmentId?: string;
    status?: string;
    role?: string;
  },
): Promise<EmployeeView[]> {
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    throw new ApiError(403, "Forbidden: Admin or HR Manager role required.");
  }

  const rows = await prisma.employee.findMany({
    where: {
      ...(filters?.departmentId ? { departmentId: filters.departmentId } : {}),
      ...(filters?.status
        ? { status: filters.status as EmployeeView["status"] }
        : {}),
      ...(filters?.role ? { role: filters.role as EmployeeView["role"] } : {}),
      ...(filters?.search
        ? {
            OR: [
              { fullName: { contains: filters.search, mode: "insensitive" } },
              { email: { contains: filters.search, mode: "insensitive" } },
              { position: { contains: filters.search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    select: EMPLOYEE_SAFE_SELECT,
    orderBy: { fullName: "asc" },
  });

  return rows.map(toEmployeeView);
}

export async function getEmployeeByIdDb(
  viewer: CurrentViewer,
  id: string,
): Promise<EmployeeView> {
  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";
  if (!isAdminOrHr && viewer.id !== id) {
    throw new ApiError(403, "Forbidden: you can only view your own profile.");
  }

  const row = await prisma.employee.findUnique({
    where: { id },
    select: EMPLOYEE_SAFE_SELECT,
  });
  if (!row) {
    throw new ApiError(404, "Employee not found.");
  }
  return toEmployeeView(row);
}

export async function createEmployeeDb(
  viewer: CurrentViewer,
  rawInput: unknown,
): Promise<{
  employee: EmployeeView;
  inviteLink: string;
  emailSent: boolean;
  emailError?: string;
}> {
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    throw new ApiError(403, "Forbidden: Admin or HR Manager role required.");
  }

  const parsed = employeeFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ApiError(
      400,
      parsed.error.issues[0]?.message ?? "Invalid employee payload.",
    );
  }
  const input: EmployeeFormInput = parsed.data;

  if (viewer.role === "HR_MANAGER" && input.role === "ADMIN") {
    throw new ApiError(
      403,
      "Forbidden: HR Managers cannot create Admin accounts.",
    );
  }

  const existing = await prisma.employee.findUnique({
    where: { email: input.email.toLowerCase() },
    select: { id: true },
  });
  if (existing) {
    throw new ApiError(409, "An employee with this email already exists.");
  }

  const rawInviteToken = generateOpaqueToken(24);
  const inviteTokenHash = hashToken(rawInviteToken);
  const inviteExpiresAt = new Date(Date.now() + 1000 * 60 * 60 * 48); // 48h

  const created = await prisma.$transaction(async (tx) => {
    const emp = await tx.employee.create({
      data: {
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        position: input.position,
        role: input.role,
        status: "ACTIVE",
        dateJoined: new Date(input.dateJoined),
        departmentId: input.departmentId ?? null,
        inviteTokenHash,
        inviteExpiresAt,
      },
      select: EMPLOYEE_SAFE_SELECT,
    });

    await tx.activityLog.create({
      data: {
        actorId: viewer.id,
        action: "CREATED_EMPLOYEE",
        entity: "Employee",
        entityId: emp.id,
      },
    });

    return emp;
  }, { maxWait: 10000, timeout: 20000 });

  const inviteLink = `/register?token=${rawInviteToken}`;
  const emailResult = await sendInviteEmail({
    to: created.email,
    fullName: created.fullName,
    invitePath: inviteLink,
  });

  return {
    employee: toEmployeeView(created),
    inviteLink,
    emailSent: emailResult.sent,
    emailError: emailResult.reason,
  };
}

export async function updateEmployeeDb(
  viewer: CurrentViewer,
  id: string,
  rawInput: unknown,
): Promise<EmployeeView> {
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    throw new ApiError(403, "Forbidden: Admin or HR Manager role required.");
  }

  const parsed = employeeFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ApiError(
      400,
      parsed.error.issues[0]?.message ?? "Invalid employee payload.",
    );
  }
  const input = parsed.data;

  const target = await prisma.employee.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
  if (!target) {
    throw new ApiError(404, "Employee not found.");
  }

  if (
    viewer.role === "HR_MANAGER" &&
    (input.role === "ADMIN" || target.role === "ADMIN")
  ) {
    throw new ApiError(
      403,
      "Forbidden: HR Managers cannot create, edit, or promote Admins.",
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const emp = await tx.employee.update({
      where: { id },
      data: {
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        position: input.position,
        role: input.role,
        departmentId: input.departmentId ?? null,
        dateJoined: new Date(input.dateJoined),
      },
      select: EMPLOYEE_SAFE_SELECT,
    });

    await tx.activityLog.create({
      data: {
        actorId: viewer.id,
        action: "UPDATED_EMPLOYEE",
        entity: "Employee",
        entityId: emp.id,
      },
    });

    return emp;
  }, { maxWait: 10000, timeout: 20000 });

  return toEmployeeView(updated);
}

export async function deactivateEmployeeDb(
  viewer: CurrentViewer,
  id: string,
): Promise<EmployeeView> {
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    throw new ApiError(403, "Forbidden: Admin or HR Manager role required.");
  }

  if (viewer.id === id) {
    throw new ApiError(400, "You cannot deactivate your own account.");
  }

  const target = await prisma.employee.findUnique({
    where: { id },
    select: { id: true, role: true, status: true },
  });
  if (!target) {
    throw new ApiError(404, "Employee not found.");
  }

  if (viewer.role === "HR_MANAGER" && target.role === "ADMIN") {
    throw new ApiError(
      403,
      "Forbidden: HR Managers cannot deactivate Admin accounts.",
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.session.deleteMany({ where: { employeeId: id } });
    await tx.department.updateMany({
      where: { headId: id },
      data: { headId: null },
    });

    const emp = await tx.employee.update({
      where: { id },
      data: { status: "DEACTIVATED" },
      select: EMPLOYEE_SAFE_SELECT,
    });

    await tx.activityLog.create({
      data: {
        actorId: viewer.id,
        action: "DEACTIVATED_EMPLOYEE",
        entity: "Employee",
        entityId: emp.id,
      },
    });

    return emp;
  }, { maxWait: 10000, timeout: 20000 });

  return toEmployeeView(updated);
}
