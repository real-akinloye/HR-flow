"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, CalendarDays, CheckCheck, MessageSquareText, Activity } from "lucide-react";

type NotificationItem = {
  id: string;
  category: "LEAVE" | "MESSAGE" | "ACTIVITY";
  title: string;
  description: string;
  href: string;
  createdAt: string;
};

const READ_AT_KEY = "hrflow_notif_read_at";

export function NotificationBell() {
  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState<NotificationItem[]>([]);
  const [lastReadAt, setLastReadAt] = React.useState<string>("");
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(READ_AT_KEY);
      if (saved) setLastReadAt(saved);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const loadNotifications = React.useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { notifications?: NotificationItem[] };
      if (Array.isArray(data.notifications)) {
        setItems(data.notifications);
      }
    } catch {
      // Keep existing items on transient errors
    }
  }, []);

  React.useEffect(() => {
    loadNotifications();
    const timer = window.setInterval(loadNotifications, 30000);
    return () => window.clearInterval(timer);
  }, [loadNotifications]);

  React.useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [open]);

  function markAllRead() {
    const now = new Date().toISOString();
    setLastReadAt(now);
    try {
      window.localStorage.setItem(READ_AT_KEY, now);
    } catch {
      // Ignore storage errors
    }
  }

  const unreadCount = items.filter(
    (item) => !lastReadAt || item.createdAt > lastReadAt,
  ).length;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        aria-expanded={open}
        title="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--accent)]/60 hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--copper)] px-1 text-[9px] font-bold text-[#1C140F]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications panel"
          className="hr-glass fixed right-3 top-[76px] z-50 w-[min(92vw,360px)] rounded-[10px] bg-[var(--popover)] shadow-2xl sm:absolute sm:top-11 sm:right-0"
        >
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
            <div>
              <p className="font-display text-sm font-bold text-[var(--foreground)] uppercase">
                Notifications
              </p>
              <p className="text-[10px] text-[var(--muted-foreground)]">
                {unreadCount > 0
                  ? `${unreadCount} unread updates`
                  : "All caught up"}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--copper)] hover:underline"
              >
                <CheckCheck size={13} />
                Mark read
              </button>
            )}
          </div>

          <div className="max-h-[340px] divide-y divide-[var(--border)] overflow-y-auto">
            {items.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-[var(--muted-foreground)]">
                No notifications yet.
              </div>
            ) : (
              items.map((item) => {
                const isUnread = !lastReadAt || item.createdAt > lastReadAt;
                const Icon =
                  item.category === "LEAVE"
                    ? CalendarDays
                    : item.category === "MESSAGE"
                      ? MessageSquareText
                      : Activity;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      markAllRead();
                      setOpen(false);
                    }}
                    className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-[var(--accent)]/50 ${
                      isUnread ? "bg-[color-mix(in_oklab,var(--copper)_8%,transparent)]" : ""
                    }`}
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--secondary)]/60 text-[var(--copper)]">
                      <Icon size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[var(--foreground)]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[var(--muted-foreground)]">
                        {item.description}
                      </p>
                      <p className="mt-1 text-[10px] text-[var(--muted-foreground)]/80">
                        {item.createdAt.slice(0, 16).replace("T", " ")}
                      </p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
