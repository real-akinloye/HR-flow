import type {
  ConversationView,
  CurrentViewer,
  DepartmentView,
  EmployeeView,
  MessageView,
} from "@/types";

export async function listAccessibleConversations(
  _viewer: CurrentViewer,
): Promise<ConversationView[]> {
  const res = await fetch("/api/messages/conversations", { cache: "no-store" });
  if (!res.ok) return [];
  const data = (await res.json()) as { conversations?: ConversationView[] };
  return data.conversations ?? [];
}

export async function getConversationThread(
  conversationId: string,
  _viewer: CurrentViewer,
): Promise<{
  permitted: boolean;
  conversation: ConversationView | null;
  messages: MessageView[];
}> {
  const res = await fetch(
    `/api/messages/conversations/${encodeURIComponent(conversationId)}`,
    { cache: "no-store" },
  );
  if (res.status === 403) {
    return { permitted: false, conversation: null, messages: [] };
  }
  if (!res.ok) {
    return { permitted: true, conversation: null, messages: [] };
  }
  const data = (await res.json()) as {
    conversation?: ConversationView | null;
    messages?: MessageView[];
  };
  return {
    permitted: true,
    conversation: data.conversation ?? null,
    messages: data.messages ?? [],
  };
}

export async function listMessageRecipients(): Promise<{
  employees: EmployeeView[];
  departments: DepartmentView[];
}> {
  const res = await fetch("/api/messages/recipients", { cache: "no-store" });
  if (!res.ok) {
    return { employees: [], departments: [] };
  }
  const data = (await res.json()) as {
    employees?: EmployeeView[];
    departments?: DepartmentView[];
  };
  return {
    employees: data.employees ?? [],
    departments: data.departments ?? [],
  };
}
