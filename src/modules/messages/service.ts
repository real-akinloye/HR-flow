import { ApiError } from "@/lib/auth/api";
import { prisma } from "@/lib/db/prisma";
import {
  canSendAsDepartment,
  canViewConversation,
} from "@/lib/permissions/visibility";
import {
  newConversationSchema,
  sendMessageSchema,
} from "@/modules/messages/schemas";
import type {
  ConversationView,
  CurrentViewer,
  MessageView,
} from "@/types";

export function buildConversationKey(params: {
  type: "DIRECT" | "EMPLOYEE_DEPARTMENT" | "DEPARTMENT_DEPARTMENT";
  employeeIds: string[];
  departmentIds: string[];
}): string {
  if (params.type === "DIRECT") {
    const sorted = [...params.employeeIds].sort();
    return `DIRECT:${sorted[0]}:${sorted[1]}`;
  }
  if (params.type === "EMPLOYEE_DEPARTMENT") {
    return `EMP_DEPT:${params.employeeIds[0]}:${params.departmentIds[0]}`;
  }
  const sorted = [...params.departmentIds].sort();
  return `DEPT_DEPT:${sorted[0]}:${sorted[1]}`;
}

async function getDeptMap() {
  const depts = await prisma.department.findMany({
    select: { id: true, name: true, ancestorIds: true },
  });
  return new Map(depts.map((d) => [d.id, d]));
}

function getVisibleDepartmentIds(
  viewer: CurrentViewer,
  deptMap: Map<string, { id: string; name: string; ancestorIds: string[] }>,
): string[] {
  const visible = new Set<string>();
  if (viewer.departmentId) visible.add(viewer.departmentId);
  for (const headedId of viewer.headedIds) {
    visible.add(headedId);
  }
  for (const dept of deptMap.values()) {
    if (
      dept.id === viewer.departmentId ||
      [dept.id, ...dept.ancestorIds].some((id) =>
        viewer.headedIds.includes(id),
      )
    ) {
      visible.add(dept.id);
    }
  }
  return [...visible];
}

function toConversationView(
  c: {
    id: string;
    type: ConversationView["type"];
    key: string;
    employeeIds: string[];
    departmentIds: string[];
    lastMessageAt: Date;
  },
  empMap: Map<string, string>,
  deptMap: Map<string, { id: string; name: string; ancestorIds: string[] }>,
  lastMessagePreview: string,
): ConversationView {
  const empNames = c.employeeIds.map((id) => empMap.get(id) ?? "Employee");
  const deptNames = c.departmentIds.map(
    (id) => deptMap.get(id)?.name ?? "Department",
  );
  const title = [...empNames, ...deptNames].join(" ↔ ");
  return {
    id: c.id,
    type: c.type,
    key: c.key,
    employeeIds: c.employeeIds,
    departmentIds: c.departmentIds,
    title: title || "Conversation",
    subtitle: c.type === "DIRECT" ? "Direct message" : "Department thread",
    lastMessageAt: c.lastMessageAt.toISOString(),
    lastMessagePreview,
  };
}

export async function listAccessibleConversationsDb(
  viewer: CurrentViewer,
): Promise<ConversationView[]> {
  const deptMap = await getDeptMap();
  const visibleDeptIds = getVisibleDepartmentIds(viewer, deptMap);

  const rows = await prisma.conversation.findMany({
    where: {
      OR: [
        { employeeIds: { has: viewer.id } },
        ...(visibleDeptIds.length > 0
          ? [{ departmentIds: { hasSome: visibleDeptIds } }]
          : []),
      ],
    },
    include: {
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { lastMessageAt: "desc" },
  });

  const empIds = [...new Set(rows.flatMap((r) => r.employeeIds))];
  const emps = empIds.length
    ? await prisma.employee.findMany({
        where: { id: { in: empIds } },
        select: { id: true, fullName: true },
      })
    : [];
  const empMap = new Map(emps.map((e) => [e.id, e.fullName]));

  return rows
    .filter((c) =>
      canViewConversation(
        {
          id: viewer.id,
          departmentId: viewer.departmentId,
          headedIds: viewer.headedIds,
        },
        {
          type: c.type,
          employeeIds: c.employeeIds,
          departments: c.departmentIds.map((id) => ({
            id,
            ancestorIds: deptMap.get(id)?.ancestorIds ?? [],
          })),
        },
      ),
    )
    .map((c) =>
      toConversationView(c, empMap, deptMap, c.messages[0]?.content ?? ""),
    );
}

export async function getConversationMessagesDb(
  viewer: CurrentViewer,
  conversationId: string,
  limit = 30,
): Promise<{ conversation: ConversationView; messages: MessageView[] }> {
  const deptMap = await getDeptMap();
  const conv = await prisma.conversation.findUnique({
    where: { id: conversationId },
  });
  if (!conv) {
    throw new ApiError(404, "Conversation not found.");
  }

  const allowed = canViewConversation(
    {
      id: viewer.id,
      departmentId: viewer.departmentId,
      headedIds: viewer.headedIds,
    },
    {
      type: conv.type,
      employeeIds: conv.employeeIds,
      departments: conv.departmentIds.map((id) => ({
        id,
        ancestorIds: deptMap.get(id)?.ancestorIds ?? [],
      })),
    },
  );

  if (!allowed) {
    throw new ApiError(
      403,
      "Forbidden: you do not have access to this conversation.",
    );
  }

  const [rows, emps] = await Promise.all([
    prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: { select: { fullName: true } },
        attachments: true,
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    }),
    conv.employeeIds.length
      ? prisma.employee.findMany({
          where: { id: { in: conv.employeeIds } },
          select: { id: true, fullName: true },
        })
      : Promise.resolve([]),
  ]);

  const empMap = new Map(emps.map((e) => [e.id, e.fullName]));
  const lastPreview = rows[rows.length - 1]?.content ?? "";

  return {
    conversation: toConversationView(conv, empMap, deptMap, lastPreview),
    messages: rows.map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      senderId: m.senderId,
      senderName: m.sender.fullName,
      senderDepartmentId: m.senderDepartmentId,
      senderDepartmentName: m.senderDepartmentId
        ? (deptMap.get(m.senderDepartmentId)?.name ?? null)
        : null,
      content: m.content,
      attachments: m.attachments.map((a) => ({
        id: a.id,
        messageId: a.messageId,
        fileName: a.fileName,
        mimeType: a.mimeType,
        size: a.size,
        uploadedAt: a.uploadedAt.toISOString(),
      })),
      createdAt: m.createdAt.toISOString(),
    })),
  };
}

export async function startConversationDb(
  viewer: CurrentViewer,
  rawInput: unknown,
): Promise<{ conversationId: string }> {
  const parsed = newConversationSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ApiError(
      400,
      parsed.error.issues[0]?.message ?? "Invalid conversation input.",
    );
  }

  const { targetType, targetId, sendAsDepartmentId, content } = parsed.data;

  if (sendAsDepartmentId) {
    if (
      !canSendAsDepartment(
        {
          id: viewer.id,
          departmentId: viewer.departmentId,
          headedIds: viewer.headedIds,
        },
        sendAsDepartmentId,
      )
    ) {
      throw new ApiError(
        403,
        "Forbidden: only a department's own head may send on its behalf.",
      );
    }
  }

  let type: "DIRECT" | "EMPLOYEE_DEPARTMENT" | "DEPARTMENT_DEPARTMENT";
  let employeeIds: string[] = [];
  let departmentIds: string[] = [];

  if (sendAsDepartmentId) {
    if (targetType === "DEPARTMENT") {
      type = "DEPARTMENT_DEPARTMENT";
      departmentIds = [sendAsDepartmentId, targetId].sort();
    } else {
      type = "EMPLOYEE_DEPARTMENT";
      employeeIds = [targetId];
      departmentIds = [sendAsDepartmentId];
    }
  } else if (targetType === "EMPLOYEE") {
    type = "DIRECT";
    employeeIds = [viewer.id, targetId].sort();
  } else {
    type = "EMPLOYEE_DEPARTMENT";
    employeeIds = [viewer.id];
    departmentIds = [targetId];
  }

  const key = buildConversationKey({ type, employeeIds, departmentIds });

  const conv = await prisma.$transaction(async (tx) => {
    const existing = await tx.conversation.findUnique({ where: { key } });
    const targetConv =
      existing ??
      (await tx.conversation.create({
        data: {
          type,
          key,
          employeeIds,
          departmentIds,
        },
      }));

    await tx.message.create({
      data: {
        conversationId: targetConv.id,
        senderId: viewer.id,
        senderDepartmentId: sendAsDepartmentId ?? null,
        content,
      },
    });

    await tx.conversation.update({
      where: { id: targetConv.id },
      data: { lastMessageAt: new Date() },
    });

    return targetConv;
  }, { maxWait: 10000, timeout: 20000 });

  return { conversationId: conv.id };
}

export async function replyToConversationDb(
  viewer: CurrentViewer,
  conversationId: string,
  rawInput: unknown,
  attachment?: {
    fileName: string;
    mimeType: string;
    size: number;
    storageKey: string;
  },
): Promise<MessageView> {
  const parsed = sendMessageSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ApiError(
      400,
      parsed.error.issues[0]?.message ?? "Message cannot be empty.",
    );
  }

  const deptMap = await getDeptMap();
  const conv = await prisma.conversation.findUnique({
    where: { id: conversationId },
  });
  if (!conv) {
    throw new ApiError(404, "Conversation not found.");
  }

  const allowed = canViewConversation(
    {
      id: viewer.id,
      departmentId: viewer.departmentId,
      headedIds: viewer.headedIds,
    },
    {
      type: conv.type,
      employeeIds: conv.employeeIds,
      departments: conv.departmentIds.map((id) => ({
        id,
        ancestorIds: deptMap.get(id)?.ancestorIds ?? [],
      })),
    },
  );
  if (!allowed) {
    throw new ApiError(
      403,
      "Forbidden: you do not have access to this conversation.",
    );
  }

  const senderDeptId = parsed.data.senderDepartmentId ?? null;
  if (senderDeptId) {
    if (conv.type === "DIRECT") {
      throw new ApiError(400, "Cannot send as a department in a direct chat.");
    }
    if (
      !canSendAsDepartment(
        {
          id: viewer.id,
          departmentId: viewer.departmentId,
          headedIds: viewer.headedIds,
        },
        senderDeptId,
      )
    ) {
      throw new ApiError(
        403,
        "Forbidden: only a department's head may send on its behalf.",
      );
    }
  }

  const resolvedAttachment = attachment ?? parsed.data.attachment ?? undefined;

  const created = await prisma.$transaction(async (tx) => {
    const msg = await tx.message.create({
      data: {
        conversationId,
        senderId: viewer.id,
        senderDepartmentId: senderDeptId,
        content: parsed.data.content,
        ...(resolvedAttachment
          ? {
              attachments: {
                create: {
                  fileName: resolvedAttachment.fileName,
                  mimeType: resolvedAttachment.mimeType,
                  size: resolvedAttachment.size,
                  storageKey: resolvedAttachment.storageKey,
                },
              },
            }
          : {}),
      },
      include: {
        sender: { select: { fullName: true } },
        attachments: true,
      },
    });

    await tx.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    return msg;
  }, { maxWait: 10000, timeout: 20000 });

  return {
    id: created.id,
    conversationId: created.conversationId,
    senderId: created.senderId,
    senderName: created.sender.fullName,
    senderDepartmentId: created.senderDepartmentId,
    senderDepartmentName: created.senderDepartmentId
      ? (deptMap.get(created.senderDepartmentId)?.name ?? null)
      : null,
    content: created.content,
    attachments: created.attachments.map((a) => ({
      id: a.id,
      messageId: a.messageId,
      fileName: a.fileName,
      mimeType: a.mimeType,
      size: a.size,
      uploadedAt: a.uploadedAt.toISOString(),
    })),
    createdAt: created.createdAt.toISOString(),
  };
}

export async function getAuthorizedAttachmentDb(
  viewer: CurrentViewer,
  attachmentId: string,
) {
  const deptMap = await getDeptMap();
  const attachment = await prisma.attachment.findUnique({
    where: { id: attachmentId },
    include: {
      message: {
        include: {
          conversation: true,
        },
      },
    },
  });

  if (!attachment) {
    throw new ApiError(404, "Attachment not found.");
  }

  const conv = attachment.message.conversation;
  const allowed = canViewConversation(
    {
      id: viewer.id,
      departmentId: viewer.departmentId,
      headedIds: viewer.headedIds,
    },
    {
      type: conv.type,
      employeeIds: conv.employeeIds,
      departments: conv.departmentIds.map((id) => ({
        id,
        ancestorIds: deptMap.get(id)?.ancestorIds ?? [],
      })),
    },
  );

  if (!allowed) {
    throw new ApiError(
      403,
      "Forbidden: you do not have permission to access this attachment.",
    );
  }

  return attachment;
}
