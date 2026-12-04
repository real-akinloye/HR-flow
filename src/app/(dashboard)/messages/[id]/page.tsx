"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { useDevRole } from "@/components/layout/DevRoleContext";
import { Badge, Button, ErrorState, Skeleton } from "@/components/ui";
import { ThreadPanel } from "@/modules/messages/components/ThreadPanel";
import {
  getConversationThread,
  listAccessibleConversations,
  listMessageRecipients,
} from "@/modules/messages/queries";
import type { ConversationView, MessageView } from "@/types";

function getInitials(title: string): string {
  return title
    .split(" ")
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export default function MessageThreadPage() {
  const params = useParams<{ id: string }>();
  const { viewer } = useDevRole();

  const [list, setList] = React.useState<ConversationView[]>([]);
  const [search, setSearch] = React.useState("");
  const [headedDepts, setHeadedDepts] = React.useState<
    { id: string; name: string }[]
  >([]);
  const [state, setState] = React.useState<{
    permitted: boolean;
    conversation: ConversationView | null;
    messages: MessageView[];
  } | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    Promise.all([
      listAccessibleConversations(viewer),
      getConversationThread(params.id, viewer),
      listMessageRecipients(),
    ]).then(([convs, thread, recipients]) => {
      if (cancelled) return;
      setList(convs);
      setState(thread);
      setHeadedDepts(
        recipients.departments
          .filter((d) => viewer.headedIds.includes(d.id))
          .map((d) => ({ id: d.id, name: d.name })),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [params.id, viewer]);

  if (!state) {
    return <Skeleton className="h-[520px] w-full" />;
  }

  if (!state.permitted) {
    return (
      <ErrorState
        title="Private Conversation"
        message="You are not permitted to view this conversation. Direct threads are visible only to their two participants."
      />
    );
  }

  if (!state.conversation) {
    return (
      <ErrorState
        title="Conversation not found"
        message="This conversation does not exist."
      />
    );
  }

  const filtered = list.filter((c) =>
    `${c.title} ${c.lastMessagePreview}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[32px] leading-none font-extrabold text-[var(--foreground)] uppercase">
            Messages
          </h1>
          <p className="mt-2 text-[13px] text-[var(--muted-foreground)]">
            Private notes and department conversations.
          </p>
        </div>
        <Link href="/messages/new">
          <Button className="rounded-[8px]">
            <Plus className="h-4 w-4" />
            New Message
          </Button>
        </Link>
      </div>

      <div className="hr-glass grid min-h-[560px] grid-cols-1 overflow-hidden md:grid-cols-[minmax(280px,0.75fr)_minmax(0,1.45fr)]">
        <div className="hidden border-r border-[var(--border)] md:block">
          <div className="border-b border-[var(--border)] p-3.5">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted-foreground)]"
              />
              <input
                aria-label="Search conversations"
                placeholder="Search conversations…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)]/70 pr-3 pl-9 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)] focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {filtered.map((conv) => (
              <Link
                key={conv.id}
                href={`/messages/${conv.id}`}
                className={`flex gap-3 p-3.5 transition-colors hover:bg-[var(--accent)]/50 ${
                  conv.id === params.id ? "bg-[var(--accent)]/60" : ""
                }`}
              >
                <span className="hr-avatar">{getInitials(conv.title)}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold text-[var(--foreground)]">
                      {conv.title}
                    </span>
                    <span className="shrink-0 text-[10px] text-[var(--muted-foreground)]">
                      {conv.lastMessageAt.slice(5, 10)}
                    </span>
                  </span>
                  <span className="mt-1 block truncate text-[11px] text-[var(--muted-foreground)]">
                    {conv.lastMessagePreview}
                  </span>
                  <span className="mt-2 inline-block">
                    <Badge
                      tone={conv.type === "DIRECT" ? "neutral" : "info"}
                    >
                      {conv.type === "DIRECT" ? "Private" : "Department"}
                    </Badge>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <ThreadPanel
          conversation={state.conversation}
          initialMessages={state.messages}
          headedDepartments={headedDepts}
        />
      </div>
    </div>
  );
}
