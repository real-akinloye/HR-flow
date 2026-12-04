import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { ApiError } from "@/lib/auth/api";
import { prisma } from "@/lib/db/prisma";
import {
  clockInDb,
  listNotClockedOutDb,
} from "@/modules/attendance/service";
import { moveDepartmentDb } from "@/modules/departments/service";
import {
  createEmployeeDb,
  deactivateEmployeeDb,
  updateEmployeeDb,
} from "@/modules/employees/service";
import { reviewLeaveDb, submitLeaveDb } from "@/modules/leave/service";
import { getConversationMessagesDb } from "@/modules/messages/service";
import type { CurrentViewer } from "@/types";

const runTag = `test-${Date.now()}`;

let adminViewer: CurrentViewer;
let hrViewer: CurrentViewer;
let aliceViewer: CurrentViewer;
let bobViewer: CurrentViewer;
let outsiderViewer: CurrentViewer;

let deptParentId = "";
let deptChildId = "";
let aliceBobConvId = "";
let deptConvId = "";
let pendingLeaveId = "";

const createdEmployeeIds: string[] = [];
const createdDeptIds: string[] = [];
const createdConvIds: string[] = [];

before(async () => {
  const admin = await prisma.employee.create({
    data: {
      fullName: "Test Admin",
      email: `${runTag}-admin@hrflow.dev`,
      phone: "+234 800 000 0001",
      position: "CEO",
      role: "ADMIN",
      status: "ACTIVE",
      dateJoined: new Date(),
    },
  });
  const hr = await prisma.employee.create({
    data: {
      fullName: "Test HR",
      email: `${runTag}-hr@hrflow.dev`,
      phone: "+234 800 000 0002",
      position: "HR Manager",
      role: "HR_MANAGER",
      status: "ACTIVE",
      dateJoined: new Date(),
    },
  });
  const alice = await prisma.employee.create({
    data: {
      fullName: "Test Alice",
      email: `${runTag}-alice@hrflow.dev`,
      phone: "+234 800 000 0003",
      position: "Engineer",
      role: "EMPLOYEE",
      status: "ACTIVE",
      dateJoined: new Date(),
    },
  });
  const bob = await prisma.employee.create({
    data: {
      fullName: "Test Bob",
      email: `${runTag}-bob@hrflow.dev`,
      phone: "+234 800 000 0004",
      position: "Engineer",
      role: "EMPLOYEE",
      status: "ACTIVE",
      dateJoined: new Date(),
    },
  });
  const outsider = await prisma.employee.create({
    data: {
      fullName: "Test Outsider",
      email: `${runTag}-outsider@hrflow.dev`,
      phone: "+234 800 000 0005",
      position: "Contractor",
      role: "EMPLOYEE",
      status: "ACTIVE",
      dateJoined: new Date(),
    },
  });

  createdEmployeeIds.push(admin.id, hr.id, alice.id, bob.id, outsider.id);

  const parentDept = await prisma.department.create({
    data: {
      name: `${runTag}-HR`,
      description: "Parent HR",
      ancestorIds: [],
      headId: hr.id,
    },
  });
  const childDept = await prisma.department.create({
    data: {
      name: `${runTag}-Recruitment`,
      description: "Child Recruitment",
      parentId: parentDept.id,
      ancestorIds: [parentDept.id],
      headId: alice.id,
    },
  });

  deptParentId = parentDept.id;
  deptChildId = childDept.id;
  createdDeptIds.push(parentDept.id, childDept.id);

  await prisma.employee.update({
    where: { id: alice.id },
    data: { departmentId: childDept.id },
  });
  await prisma.employee.update({
    where: { id: bob.id },
    data: { departmentId: childDept.id },
  });

  const sortedPair = [alice.id, bob.id].sort();
  const directConv = await prisma.conversation.create({
    data: {
      type: "DIRECT",
      key: `DIRECT:${sortedPair[0]}:${sortedPair[1]}:${runTag}`,
      employeeIds: sortedPair,
      departmentIds: [],
    },
  });
  aliceBobConvId = directConv.id;

  const deptConv = await prisma.conversation.create({
    data: {
      type: "EMPLOYEE_DEPARTMENT",
      key: `EMP_DEPT:${bob.id}:${childDept.id}:${runTag}`,
      employeeIds: [bob.id],
      departmentIds: [childDept.id],
    },
  });
  deptConvId = deptConv.id;
  createdConvIds.push(directConv.id, deptConv.id);

  adminViewer = {
    id: admin.id,
    fullName: admin.fullName,
    email: admin.email,
    position: admin.position,
    role: "ADMIN",
    departmentId: null,
    departmentName: null,
    headedIds: [],
  };
  hrViewer = {
    id: hr.id,
    fullName: hr.fullName,
    email: hr.email,
    position: hr.position,
    role: "HR_MANAGER",
    departmentId: parentDept.id,
    departmentName: parentDept.name,
    headedIds: [parentDept.id],
  };
  aliceViewer = {
    id: alice.id,
    fullName: alice.fullName,
    email: alice.email,
    position: alice.position,
    role: "EMPLOYEE",
    departmentId: childDept.id,
    departmentName: childDept.name,
    headedIds: [childDept.id],
  };
  bobViewer = {
    id: bob.id,
    fullName: bob.fullName,
    email: bob.email,
    position: bob.position,
    role: "EMPLOYEE",
    departmentId: childDept.id,
    departmentName: childDept.name,
    headedIds: [],
  };
  outsiderViewer = {
    id: outsider.id,
    fullName: outsider.fullName,
    email: outsider.email,
    position: outsider.position,
    role: "EMPLOYEE",
    departmentId: null,
    departmentName: null,
    headedIds: [],
  };
});

after(async () => {
  await prisma.activityLog.deleteMany({
    where: { actorId: { in: createdEmployeeIds } },
  });
  await prisma.session.deleteMany({
    where: { employeeId: { in: createdEmployeeIds } },
  });
  await prisma.leaveRequest.deleteMany({
    where: { requesterId: { in: createdEmployeeIds } },
  });
  await prisma.attendance.deleteMany({
    where: { employeeId: { in: createdEmployeeIds } },
  });
  await prisma.message.deleteMany({
    where: { conversationId: { in: createdConvIds } },
  });
  await prisma.conversation.deleteMany({
    where: { id: { in: createdConvIds } },
  });
  await prisma.employee.updateMany({
    where: { id: { in: createdEmployeeIds } },
    data: { departmentId: null },
  });
  await prisma.department.updateMany({
    where: { id: { in: createdDeptIds } },
    data: { parentId: null, headId: null },
  });
  await prisma.department.deleteMany({
    where: { id: { in: createdDeptIds } },
  });
  await prisma.employee.deleteMany({
    where: { id: { in: createdEmployeeIds } },
  });
  await prisma.$disconnect();
});

describe("HRFlow Authorization & Integrity", () => {
  it("blocks HR head and Admin from reading Alice-Bob DIRECT messages", async () => {
    await assert.rejects(
      () => getConversationMessagesDb(adminViewer, aliceBobConvId),
      (err: unknown) => err instanceof ApiError && err.status === 403,
    );
    await assert.rejects(
      () => getConversationMessagesDb(hrViewer, aliceBobConvId),
      (err: unknown) => err instanceof ApiError && err.status === 403,
    );
    const aliceRes = await getConversationMessagesDb(aliceViewer, aliceBobConvId);
    assert.ok(Array.isArray(aliceRes.messages));
  });

  it("blocks outsiders from reading department threads while allowing ancestor head", async () => {
    await assert.rejects(
      () => getConversationMessagesDb(outsiderViewer, deptConvId),
      (err: unknown) => err instanceof ApiError && err.status === 403,
    );
    const hrRes = await getConversationMessagesDb(hrViewer, deptConvId);
    assert.ok(Array.isArray(hrRes.messages));
  });

  it("blocks employees from editing others and HR from creating Admins", async () => {
    await assert.rejects(
      () =>
        updateEmployeeDb(bobViewer, aliceViewer.id, {
          fullName: "Hacked",
          email: aliceViewer.email,
          phone: "+234 800 000 0003",
          position: "Engineer",
          role: "EMPLOYEE",
          departmentId: deptChildId,
          dateJoined: "2024-01-01",
        }),
      (err: unknown) => err instanceof ApiError && err.status === 403,
    );

    await assert.rejects(
      () =>
        createEmployeeDb(hrViewer, {
          fullName: "Rogue Admin",
          email: `${runTag}-rogue@hrflow.dev`,
          phone: "+234 800 000 0099",
          position: "Admin",
          role: "ADMIN",
          departmentId: null,
          dateJoined: "2026-12-04",
        }),
      (err: unknown) => err instanceof ApiError && err.status === 403,
    );
  });

  it("rejects department self-parenting and hierarchy cycles", async () => {
    await assert.rejects(
      () => moveDepartmentDb(adminViewer, deptParentId, deptParentId),
      (err: unknown) => err instanceof ApiError && err.status === 400,
    );
    await assert.rejects(
      () => moveDepartmentDb(adminViewer, deptParentId, deptChildId),
      (err: unknown) => err instanceof ApiError && err.status === 400,
    );
  });

  it("rejects double clock-in and finds records missing clockOut", async () => {
    const rec = await clockInDb(bobViewer);
    assert.equal(rec.clockOut, null);

    await assert.rejects(
      () => clockInDb(bobViewer),
      (err: unknown) => err instanceof ApiError && err.status === 409,
    );

    const openShifts = await listNotClockedOutDb(hrViewer, rec.day);
    assert.ok(openShifts.some((s) => s.employeeId === bobViewer.id));
  });

  it("rejects overlapping leave and self-approval", async () => {
    const leave = await submitLeaveDb(hrViewer, {
      type: "ANNUAL",
      startDate: "2027-01-10",
      endDate: "2027-01-12",
      reason: "Family vacation",
    });
    pendingLeaveId = leave.id;

    await assert.rejects(
      () =>
        submitLeaveDb(hrViewer, {
          type: "SICK",
          startDate: "2027-01-11",
          endDate: "2027-01-13",
          reason: "Overlapping test",
        }),
      (err: unknown) => err instanceof ApiError && err.status === 409,
    );

    await assert.rejects(
      () => reviewLeaveDb(hrViewer, pendingLeaveId, "APPROVED"),
      (err: unknown) => err instanceof ApiError && err.status === 403,
    );

    await assert.rejects(
      () => reviewLeaveDb(bobViewer, pendingLeaveId, "APPROVED"),
      (err: unknown) => err instanceof ApiError && err.status === 403,
    );
  });

  it("deletes active sessions when an employee is deactivated", async () => {
    await prisma.session.create({
      data: {
        tokenHash: `${runTag}-session-hash`,
        employeeId: outsiderViewer.id,
        expiresAt: new Date(Date.now() + 60_000),
      },
    });

    await deactivateEmployeeDb(adminViewer, outsiderViewer.id);
    const remaining = await prisma.session.count({
      where: { employeeId: outsiderViewer.id },
    });
    assert.equal(remaining, 0);
  });
});
