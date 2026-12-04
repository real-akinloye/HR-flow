import { ApiError } from "@/lib/auth/api";
import { prisma } from "@/lib/db/prisma";
import { canMoveDepartment } from "@/lib/permissions/visibility";
import { departmentFormSchema } from "@/modules/departments/schemas";
import type { CurrentViewer, DepartmentView, EmployeeView } from "@/types";

type DeptRow = {
  id: string;
  name: string;
  description: string;
  parentId: string | null;
  ancestorIds: string[];
  headId: string | null;
  head: { fullName: string } | null;
  _count: { members: number };
};

function toDepartmentView(row: DeptRow): DepartmentView {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    parentId: row.parentId,
    ancestorIds: row.ancestorIds,
    headId: row.headId,
    headName: row.head?.fullName ?? null,
    memberCount: row._count.members,
  };
}

async function assertValidHead(headId: string | null) {
  if (!headId) return;
  const emp = await prisma.employee.findUnique({
    where: { id: headId },
    select: { id: true, status: true },
  });
  if (!emp || emp.status !== "ACTIVE") {
    throw new ApiError(400, "Department head must be an active employee.");
  }
}

export async function listDepartmentsDb(): Promise<DepartmentView[]> {
  const rows = await prisma.department.findMany({
    include: {
      head: { select: { fullName: true } },
      _count: { select: { members: true } },
    },
    orderBy: { name: "asc" },
  });
  return rows.map(toDepartmentView);
}

export async function getDepartmentDetailsDb(
  viewer: CurrentViewer,
  id: string,
): Promise<{
  department: DepartmentView;
  ancestors: DepartmentView[];
  children: DepartmentView[];
  members: Pick<EmployeeView, "id" | "fullName" | "position" | "status">[];
}> {
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    throw new ApiError(403, "Forbidden: Admin or HR Manager role required.");
  }

  const all = await listDepartmentsDb();
  const map = new Map(all.map((d) => [d.id, d]));
  const department = map.get(id);
  if (!department) {
    throw new ApiError(404, "Department not found.");
  }

  const ancestors = department.ancestorIds
    .map((aid) => map.get(aid))
    .filter((d): d is DepartmentView => Boolean(d));
  const children = all.filter((d) => d.parentId === department.id);
  const members = await prisma.employee.findMany({
    where: { departmentId: department.id },
    select: { id: true, fullName: true, position: true, status: true },
    orderBy: { fullName: "asc" },
  });

  return { department, ancestors, children, members };
}

export async function createDepartmentDb(
  viewer: CurrentViewer,
  rawInput: unknown,
): Promise<DepartmentView> {
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    throw new ApiError(403, "Forbidden: Admin or HR Manager role required.");
  }

  const parsed = departmentFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ApiError(
      400,
      parsed.error.issues[0]?.message ?? "Invalid department payload.",
    );
  }
  const input = parsed.data;
  await assertValidHead(input.headId);

  let ancestorIds: string[] = [];
  if (input.parentId) {
    const parent = await prisma.department.findUnique({
      where: { id: input.parentId },
      select: { id: true, ancestorIds: true },
    });
    if (!parent) {
      throw new ApiError(404, "Parent department not found.");
    }
    ancestorIds = [...parent.ancestorIds, parent.id];
  }

  const created = await prisma.$transaction(async (tx) => {
    const dept = await tx.department.create({
      data: {
        name: input.name,
        description: input.description,
        parentId: input.parentId ?? null,
        ancestorIds,
        headId: input.headId ?? null,
      },
      include: {
        head: { select: { fullName: true } },
        _count: { select: { members: true } },
      },
    });

    await tx.activityLog.create({
      data: {
        actorId: viewer.id,
        action: "CREATED_DEPARTMENT",
        entity: "Department",
        entityId: dept.id,
      },
    });

    return dept;
  });

  return toDepartmentView(created);
}

export async function updateDepartmentDb(
  viewer: CurrentViewer,
  id: string,
  rawInput: unknown,
): Promise<DepartmentView> {
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    throw new ApiError(403, "Forbidden: Admin or HR Manager role required.");
  }

  const parsed = departmentFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ApiError(
      400,
      parsed.error.issues[0]?.message ?? "Invalid department payload.",
    );
  }
  const input = parsed.data;
  await assertValidHead(input.headId);

  const existing = await prisma.department.findUnique({
    where: { id },
    select: { id: true, parentId: true },
  });
  if (!existing) {
    throw new ApiError(404, "Department not found.");
  }

  if (input.parentId !== existing.parentId) {
    await moveDepartmentDb(viewer, id, input.parentId);
  }

  const updated = await prisma.$transaction(async (tx) => {
    const dept = await tx.department.update({
      where: { id },
      data: {
        name: input.name,
        description: input.description,
        headId: input.headId ?? null,
      },
      include: {
        head: { select: { fullName: true } },
        _count: { select: { members: true } },
      },
    });

    await tx.activityLog.create({
      data: {
        actorId: viewer.id,
        action: "UPDATED_DEPARTMENT",
        entity: "Department",
        entityId: dept.id,
      },
    });

    return dept;
  });

  return toDepartmentView(updated);
}

export async function moveDepartmentDb(
  viewer: CurrentViewer,
  departmentId: string,
  newParentId: string | null,
): Promise<void> {
  if (viewer.role !== "ADMIN" && viewer.role !== "HR_MANAGER") {
    throw new ApiError(403, "Forbidden: Admin or HR Manager role required.");
  }

  await prisma.$transaction(async (tx) => {
    const dept = await tx.department.findUnique({
      where: { id: departmentId },
      select: { id: true, ancestorIds: true },
    });
    if (!dept) {
      throw new ApiError(404, "Department not found.");
    }

    let newParent: { id: string; ancestorIds: string[] } | null = null;
    if (newParentId) {
      newParent = await tx.department.findUnique({
        where: { id: newParentId },
        select: { id: true, ancestorIds: true },
      });
      if (!newParent) {
        throw new ApiError(404, "Target parent department not found.");
      }
    }

    if (!canMoveDepartment(departmentId, newParent)) {
      throw new ApiError(
        400,
        "Invalid move: a department cannot be moved under itself or a descendant.",
      );
    }

    const newAncestors = newParent
      ? [...newParent.ancestorIds, newParent.id]
      : [];

    await tx.department.update({
      where: { id: departmentId },
      data: {
        parentId: newParentId,
        ancestorIds: newAncestors,
      },
    });

    const descendants = await tx.department.findMany({
      where: { ancestorIds: { has: departmentId } },
      select: { id: true, ancestorIds: true },
    });

    for (const desc of descendants) {
      const idx = desc.ancestorIds.indexOf(departmentId);
      const suffix = idx >= 0 ? desc.ancestorIds.slice(idx + 1) : [];
      await tx.department.update({
        where: { id: desc.id },
        data: {
          ancestorIds: [...newAncestors, departmentId, ...suffix],
        },
      });
    }

    await tx.activityLog.create({
      data: {
        actorId: viewer.id,
        action: "MOVED_DEPARTMENT",
        entity: "Department",
        entityId: departmentId,
      },
    });
  }, { maxWait: 10000, timeout: 20000 });
}
