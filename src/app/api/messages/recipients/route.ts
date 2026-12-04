import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/auth/api";
import { prisma } from "@/lib/db/prisma";
import { listDepartmentsDb } from "@/modules/departments/service";
import type { EmployeeView } from "@/types";

export async function GET() {
  try {
    await requireApiUser();
    const [rawEmployees, departments] = await Promise.all([
      prisma.employee.findMany({
        where: { status: { not: "DEACTIVATED" } },
        orderBy: { fullName: "asc" },
      }),
      listDepartmentsDb(),
    ]);

    const deptNameById = new Map(departments.map((d) => [d.id, d.name]));

    const employees: EmployeeView[] = rawEmployees.map((e) => ({
      id: e.id,
      fullName: e.fullName,
      email: e.email,
      phone: e.phone,
      position: e.position,
      role: e.role,
      status: e.status,
      departmentId: e.departmentId,
      departmentName: e.departmentId
        ? (deptNameById.get(e.departmentId) ?? null)
        : null,
      headedDepartmentIds: departments
        .filter((d) => d.headId === e.id)
        .map((d) => d.id),
      dateJoined: e.dateJoined.toISOString(),
      imageKey: e.imageKey,
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    }));

    return NextResponse.json({ employees, departments });
  } catch (err) {
    return handleApiError(err);
  }
}
