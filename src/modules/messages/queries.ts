import {
  MOCK_CONVERSATIONS,
  MOCK_DEPARTMENTS,
  MOCK_EMPLOYEES,
  MOCK_MESSAGES,
} from "@/lib/mock/data";
import { canViewConversation } from "@/lib/permissions/visibility";
import type {
  ConversationView,
  CurrentViewer,
  DepartmentView,
  EmployeeView,
  MessageView,
} from "@/types";

function toAccess(conv: ConversationView) {
  const deptMap = new Map(MOCK_DEPARTMENTS.map((d) => [d.id, d]));
  return {
    type: conv.type,
    employeeIds: conv.employeeIds,
    departments: conv.departmentIds.map((id) => ({
      id,
      ancestorIds: deptMap.get(id)?.ancestorIds ?? [],
    })),
  };
}

export async function listAccessibleConversations(
  viewer: CurrentViewer,
): Promise<ConversationView[]> {
  return MOCK_CONVERSATIONS.filter((c) =>
    canViewConversation(
      {
        id: viewer.id,
        departmentId: viewer.departmentId,
        headedIds: viewer.headedIds,
      },
      toAccess(c),
    ),
  );
}

export async function getConversationThread(
  conversationId: string,
  viewer: CurrentViewer,
): Promise<{
  permitted: boolean;
  conversation: ConversationView | null;
  messages: MessageView[];
}> {
  const conversation =
    MOCK_CONVERSATIONS.find((c) => c.id === conversationId) ?? null;
  if (!conversation) {
    return { permitted: true, conversation: null, messages: [] };
  }

  const permitted = canViewConversation(
    {
      id: viewer.id,
      departmentId: viewer.departmentId,
      headedIds: viewer.headedIds,
    },
    toAccess(conversation),
  );

  if (!permitted) {
    return { permitted: false, conversation: null, messages: [] };
  }

  const messages = MOCK_MESSAGES.filter(
    (m) => m.conversationId === conversation.id,
  );
  return { permitted: true, conversation, messages };
}

export async function listMessageRecipients(): Promise<{
  employees: EmployeeView[];
  departments: DepartmentView[];
}> {
  return {
    employees: MOCK_EMPLOYEES.filter((e) => e.status !== "DEACTIVATED"),
    departments: MOCK_DEPARTMENTS,
  };
}
