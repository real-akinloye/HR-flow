import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin1234!", 12);

  // 1. Admin employee
  const admin = await prisma.employee.upsert({
    where: { email: "adaobi@hrflow.dev" },
    update: {},
    create: {
      fullName: "Adaobi Okafor",
      email: "adaobi@hrflow.dev",
      phone: "+234 801 100 0001",
      position: "Chief Executive Officer",
      role: "ADMIN",
      status: "ACTIVE",
      dateJoined: new Date("2023-01-15T09:00:00.000Z"),
      passwordHash,
    },
  });

  // 2. HR Manager
  const hr = await prisma.employee.upsert({
    where: { email: "tunde@hrflow.dev" },
    update: {},
    create: {
      fullName: "Tunde Bakare",
      email: "tunde@hrflow.dev",
      phone: "+234 801 100 0002",
      position: "HR Manager",
      role: "HR_MANAGER",
      status: "ACTIVE",
      dateJoined: new Date("2023-03-01T09:00:00.000Z"),
      passwordHash,
    },
  });

  // 3. Alice & Bob (Employees)
  const alice = await prisma.employee.upsert({
    where: { email: "alice@hrflow.dev" },
    update: {},
    create: {
      fullName: "Alice Mensah",
      email: "alice@hrflow.dev",
      phone: "+234 801 100 0003",
      position: "Head of Engineering",
      role: "EMPLOYEE",
      status: "ACTIVE",
      dateJoined: new Date("2023-05-10T09:00:00.000Z"),
      passwordHash,
    },
  });

  const bob = await prisma.employee.upsert({
    where: { email: "bob@hrflow.dev" },
    update: {},
    create: {
      fullName: "Bob Adeyemi",
      email: "bob@hrflow.dev",
      phone: "+234 801 100 0004",
      position: "Senior Frontend Engineer",
      role: "EMPLOYEE",
      status: "ACTIVE",
      dateJoined: new Date("2024-02-12T09:00:00.000Z"),
      passwordHash,
    },
  });

  // 4. Departments tree
  const exec = await prisma.department.upsert({
    where: { name: "Executive" },
    update: { headId: admin.id },
    create: {
      name: "Executive",
      description: "Company leadership and strategic direction.",
      ancestorIds: [],
      headId: admin.id,
    },
  });

  const people = await prisma.department.upsert({
    where: { name: "People & Operations" },
    update: { parentId: exec.id, ancestorIds: [exec.id], headId: hr.id },
    create: {
      name: "People & Operations",
      description: "Human resources, talent, and workplace operations.",
      parentId: exec.id,
      ancestorIds: [exec.id],
      headId: hr.id,
    },
  });

  const eng = await prisma.department.upsert({
    where: { name: "Engineering" },
    update: { parentId: exec.id, ancestorIds: [exec.id], headId: alice.id },
    create: {
      name: "Engineering",
      description: "Software architecture, product delivery, and infrastructure.",
      parentId: exec.id,
      ancestorIds: [exec.id],
      headId: alice.id,
    },
  });

  // Assign departments
  await prisma.employee.update({
    where: { id: admin.id },
    data: { departmentId: exec.id },
  });
  await prisma.employee.update({
    where: { id: hr.id },
    data: { departmentId: people.id },
  });
  await prisma.employee.update({
    where: { id: alice.id },
    data: { departmentId: eng.id },
  });
  await prisma.employee.update({
    where: { id: bob.id },
    data: { departmentId: eng.id },
  });

  // 5. Private Alice-Bob conversation
  const sortedIds = [alice.id, bob.id].sort();
  const key = `DIRECT:${sortedIds[0]}:${sortedIds[1]}`;
  const conv = await prisma.conversation.upsert({
    where: { key },
    update: {},
    create: {
      type: "DIRECT",
      key,
      employeeIds: sortedIds,
      departmentIds: [],
    },
  });

  const existingMsgs = await prisma.message.count({
    where: { conversationId: conv.id },
  });
  if (existingMsgs === 0) {
    await prisma.message.create({
      data: {
        conversationId: conv.id,
        senderId: alice.id,
        content: "Can we review the Q4 sprint handoff notes?",
      },
    });
  }

  console.log("Seeded HRFlow initial data (Admin: adaobi@hrflow.dev / Admin1234!)");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
