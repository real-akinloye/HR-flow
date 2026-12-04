"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  UsersRound,
  X,
} from "lucide-react";
import type { DevRolePreset } from "@/types";
import { BrandLogo } from "./BrandLogo";
import { useDevRole } from "./DevRoleContext";
import { NotificationBell } from "./NotificationBell";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  adminHrOnly?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/employees", label: "Employees", icon: UsersRound, adminHrOnly: true },
  {
    href: "/departments",
    label: "Departments",
    icon: Building2,
    adminHrOnly: true,
  },
  { href: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/leave", label: "Leave", icon: CalendarDays },
  { href: "/messages", label: "Messages", icon: MessageSquareText },
];

const MOBILE_NAV: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/leave", label: "Leave", icon: CalendarDays },
  { href: "/messages", label: "Messages", icon: MessageSquareText },
];

const PRESET_LABELS: Record<DevRolePreset, string> = {
  ADMIN: "Admin",
  HR_MANAGER: "HR Manager",
  DEPT_HEAD: "Department Head",
  EMPLOYEE: "Employee",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { preset, setPreset, viewer, canSwitchRole } = useDevRole();
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      try {
        window.localStorage.removeItem("hrflow_dev_role");
      } catch {
        // Ignore storage access errors
      }
    } finally {
      setMoreOpen(false);
      router.push("/login");
      router.refresh();
      setLoggingOut(false);
    }
  };

  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  React.useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.adminHrOnly || isAdminOrHr,
  );

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const firstName = viewer.fullName.split(" ")[0] ?? viewer.fullName;

  return (
    <div className="hr-shell">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-[var(--primary)] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--primary-foreground)]"
      >
        Skip to main content
      </a>

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hr-sidebar ${collapsed ? "w-[74px]" : "w-[248px]"}`}
        aria-label="Main navigation"
      >
        <div
          className={`flex items-center pt-6 pb-5 ${
            collapsed ? "flex-col gap-3 px-2" : "justify-between px-5"
          }`}
        >
          <Link
            href="/dashboard"
            className="flex items-center no-underline"
            aria-label="HR/FLOW dashboard"
          >
            <BrandLogo compact={collapsed} size={36} />
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-transparent text-[var(--muted-foreground)] transition-colors hover:border-[var(--border)] hover:bg-[var(--accent)]/60 hover:text-[var(--foreground)]"
          >
            {collapsed ? (
              <PanelLeftOpen size={16} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={16} aria-hidden="true" />
            )}
          </button>
        </div>

        <nav className="grid gap-1.5 px-3 py-3" aria-label="Workspace">
          {!collapsed && (
            <p className="mx-2.5 mb-2 text-[10px] font-bold tracking-[0.08em] text-[var(--muted-foreground)] uppercase">
              Workspace
            </p>
          )}
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`hr-nav-link ${collapsed ? "justify-center px-0" : ""}`}
                data-active={active}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={16} aria-hidden="true" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-3.5">
          <Link
            href={`/employees/${viewer.id}`}
            title={collapsed ? viewer.fullName : undefined}
            className={`hr-glass block rounded-[8px] transition-colors hover:bg-[var(--accent)]/40 ${
              collapsed ? "p-2" : "p-3"
            }`}
          >
            <div
              className={`flex items-center ${
                collapsed ? "justify-center" : "gap-2.5"
              }`}
            >
              <span className="hr-avatar">{getInitials(viewer.fullName)}</span>
              {!collapsed && (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-[var(--foreground)]">
                      {viewer.fullName}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-[var(--muted-foreground)]">
                      {viewer.departmentName ?? "HRFlow Labs"}
                    </span>
                  </span>
                  <ChevronDown
                    size={14}
                    className="text-[var(--muted-foreground)]"
                    aria-hidden="true"
                  />
                </>
              )}
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div
        className={`min-w-0 flex-1 transition-[margin,width] duration-200 ${
          collapsed
            ? "md:ml-[74px] md:w-[calc(100%-74px)]"
            : "md:ml-[248px] md:w-[calc(100%-248px)]"
        }`}
      >
        <header className="hr-topbar">
          <div className="flex items-center gap-3.5">
            <span className="md:hidden">
              <BrandLogo compact size={34} />
            </span>
            <div>
              <div className="hidden text-[11px] text-[var(--muted-foreground)] sm:block">
                HRFlow Labs · People operations
              </div>
              <div className="text-[13px] font-semibold text-[var(--foreground)]">
                Good morning, {firstName}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {canSwitchRole && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="dev-role-select"
                  className="hidden text-[11px] text-[var(--muted-foreground)] md:inline"
                >
                  View as
                </label>
                <select
                  id="dev-role-select"
                  aria-label="Choose demo role"
                  value={preset}
                  onChange={(e) => setPreset(e.target.value as DevRolePreset)}
                  className="h-9 rounded-[8px] border border-[var(--input)] bg-[var(--card)]/70 px-2.5 text-xs font-medium text-[var(--foreground)] focus:border-[var(--ring)] focus:outline-none"
                >
                  {(Object.keys(PRESET_LABELS) as DevRolePreset[]).map((key) => (
                    <option
                      key={key}
                      value={key}
                      className="bg-[var(--popover)] text-[var(--popover-foreground)]"
                    >
                      {PRESET_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <NotificationBell />

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="hidden items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--card)]/70 px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] disabled:opacity-60 sm:inline-flex"
            >
              <LogOut size={13} aria-hidden="true" />
              <span>{loggingOut ? "Logging out..." : "Log out"}</span>
            </button>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-[1440px] px-4 pt-6 pb-24 sm:px-8 sm:pt-7 md:pb-12"
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--border)] bg-[color-mix(in_oklab,var(--background)_88%,transparent)] px-2 py-2 backdrop-blur-md md:hidden"
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 rounded-[8px] py-1 text-[10px] font-semibold ${
                active
                  ? "text-[var(--copper)]"
                  : "text-[var(--muted-foreground)]"
              }`}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen((prev) => !prev)}
          aria-expanded={moreOpen}
          className="flex flex-col items-center justify-center gap-1 rounded-[8px] py-1 text-[10px] font-semibold text-[var(--muted-foreground)]"
        >
          <MoreHorizontal size={17} aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="hr-glass fixed right-3 bottom-[68px] z-40 grid min-w-44 gap-1 rounded-[10px] bg-[var(--popover)] p-2 md:hidden">
          {isAdminOrHr && (
            <>
              <Link
                className="hr-nav-link"
                href="/employees"
                onClick={() => setMoreOpen(false)}
              >
                <UsersRound size={15} />
                Employees
              </Link>
              <Link
                className="hr-nav-link"
                href="/departments"
                onClick={() => setMoreOpen(false)}
              >
                <Building2 size={15} />
                Departments
              </Link>
            </>
          )}
          <Link
            className="hr-nav-link"
            href={`/employees/${viewer.id}`}
            onClick={() => setMoreOpen(false)}
          >
            <BriefcaseBusiness size={15} />
            My profile
          </Link>
          <button
            type="button"
            className="hr-nav-link text-left text-xs disabled:opacity-60"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={15} />
            {loggingOut ? "Logging out..." : "Log out"}
          </button>
          <button
            type="button"
            className="hr-nav-link text-left text-xs"
            onClick={() => setMoreOpen(false)}
          >
            <X size={15} />
            Close menu
          </button>
        </div>
      )}
    </div>
  );
}
