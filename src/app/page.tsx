import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileCheck2,
  Lock,
  MessageSquareText,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";

const FEATURES = [
  {
    title: "Org Hierarchy",
    description:
      "Manage employees, role permissions, and a cycle-safe department tree with parent/child navigation.",
    icon: Building2,
  },
  {
    title: "Attendance Pulse",
    description:
      "One-tap Clock In / Clock Out in Africa/Lagos timezone with shift history and team snapshots.",
    icon: Clock,
  },
  {
    title: "Leave Workflows",
    description:
      "Conflict-checked leave submissions, HR approval queues, and mandatory rejection notes.",
    icon: CalendarDays,
  },
  {
    title: "Private Messaging",
    description:
      "Participant-only direct threads with zero admin override, plus department-head broadcasts.",
    icon: MessageSquareText,
  },
];

const ROLE_VIEWS = [
  {
    role: "Admin",
    summary: "Full organization oversight",
    points: [
      "Create & promote all roles including Admins",
      "Manage department tree, heads & moves",
      "View team attendance, leave queue & activity",
    ],
  },
  {
    role: "HR Manager",
    summary: "People & leave operations",
    points: [
      "Onboard employees & generate invite links",
      "Approve or reject pending leave requests",
      "Cannot create or promote Admin accounts",
    ],
  },
  {
    role: "Department Head",
    summary: "Team & channel leadership",
    points: [
      "Send messages on behalf of headed departments",
      "View child-department threads in hierarchy",
      "Track personal attendance & leave requests",
    ],
  },
  {
    role: "Employee",
    summary: "Focused self-service",
    points: [
      "Clock in/out and filter personal history",
      "Submit leave requests & view decisions",
      "Private 1:1 chats & department threads",
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Invite & Activate",
    description:
      "Admin or HR creates an employee profile and shares an expiring invite token link for password setup.",
  },
  {
    step: "02",
    title: "Structure Departments",
    description:
      "Build nested departments, assign active heads, and move teams safely without hierarchy cycles.",
  },
  {
    step: "03",
    title: "Operate & Communicate",
    description:
      "Log daily attendance in Africa/Lagos, review leave with conflict protection, and message securely.",
  },
];

export default function LandingPage() {
  return (
    <div className="hr-shell flex min-h-screen flex-col">
      {/* Top Navigation */}
      <header className="hr-topbar mx-auto w-full max-w-[1280px]">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <span className="hr-brand-mark">H</span>
          <span>
            <span className="hr-brand-name block text-[var(--foreground)]">
              HRFlow
            </span>
            <span className="hr-brand-sub block">People, connected</span>
          </span>
        </Link>

        <nav
          aria-label="Landing sections"
          className="hidden items-center gap-6 text-xs font-semibold text-[var(--muted-foreground)] md:flex"
        >
          <a href="#capabilities" className="hover:text-[var(--foreground)]">
            Capabilities
          </a>
          <a href="#roles" className="hover:text-[var(--foreground)]">
            Roles
          </a>
          <a href="#privacy" className="hover:text-[var(--foreground)]">
            Privacy
          </a>
          <a href="#workflows" className="hover:text-[var(--foreground)]">
            Workflows
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href="/login">
            <Button variant="outline" className="rounded-[8px]">
              Sign in
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button className="rounded-[8px]">
              Live Demo
              <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-12 px-4 py-10 sm:px-8 sm:py-14">
        {/* Hero Split Section */}
        <section className="hr-glass grid grid-cols-1 items-center gap-8 rounded-[12px] p-6 sm:p-10 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-[6px] border border-[var(--glass-border)] bg-[color-mix(in_oklab,var(--copper)_12%,transparent)] px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-[var(--copper)] uppercase">
              <ShieldCheck size={14} />
              Enterprise People &amp; Operations Suite
            </div>

            <h1 className="font-display mt-5 text-[40px] leading-[0.95] font-extrabold text-[var(--foreground)] uppercase sm:text-[58px]">
              People operations, built for clarity and trust.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
              Unify your employee directory, department hierarchy, daily
              attendance, leave approvals, and privacy-enforced internal
              messaging in one calm, architectural workspace.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/dashboard">
                <Button size="lg" className="rounded-[8px]">
                  Explore Live Demo
                  <ArrowRight size={16} />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="rounded-[8px]">
                  Sign in to Workspace
                </Button>
              </Link>
              <Link
                href="/register?token=demo-invite-token"
                className="px-2 py-2 text-xs font-semibold text-[var(--copper)] hover:underline"
              >
                Activate invite →
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[var(--border)] pt-5">
              <div>
                <p className="font-display text-2xl font-bold text-[var(--foreground)]">
                  18
                </p>
                <p className="text-[11px] text-[var(--muted-foreground)]">
                  App Router Views
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[var(--foreground)]">
                  4 Roles
                </p>
                <p className="text-[11px] text-[var(--muted-foreground)]">
                  Live Demo Switcher
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[var(--copper)]">
                  100%
                </p>
                <p className="text-[11px] text-[var(--muted-foreground)]">
                  Private Direct Chats
                </p>
              </div>
            </div>
          </div>

          {/* Interactive-style Workspace Snapshot Card */}
          <div className="rounded-[10px] border border-[var(--glass-border)] bg-[var(--background)]/75 p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div>
                <p className="text-[10px] font-bold tracking-[0.08em] text-[var(--muted-foreground)] uppercase">
                  Live Workspace Preview
                </p>
                <p className="font-display mt-0.5 text-lg font-bold text-[var(--foreground)] uppercase">
                  People, in focus.
                </p>
              </div>
              <Badge tone="info">Admin View</Badge>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-[8px] border border-[var(--border)] bg-[var(--card)]/70 p-3">
                <span className="text-[10px] text-[var(--muted-foreground)]">
                  Total Employees
                </span>
                <p className="font-display mt-1 text-2xl font-bold text-[var(--foreground)]">
                  248
                </p>
              </div>
              <div className="rounded-[8px] border border-[var(--border)] bg-[var(--card)]/70 p-3">
                <span className="text-[10px] text-[var(--muted-foreground)]">
                  Present Today
                </span>
                <p className="font-display mt-1 text-2xl font-bold text-[var(--copper)]">
                  87%
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-[8px] border border-[var(--border)] bg-[var(--card)]/60 p-3.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[var(--foreground)]">
                  Attendance Pulse
                </span>
                <span className="text-[var(--muted-foreground)]">
                  Africa/Lagos
                </span>
              </div>
              <div className="mt-3 grid h-16 grid-cols-5 items-end gap-2">
                {[55, 78, 66, 88, 72].map((h, i) => (
                  <div
                    key={i}
                    className="flex h-full items-end justify-center gap-1"
                  >
                    <span
                      className="w-2.5 rounded-t-[3px] bg-[var(--copper)]"
                      style={{ height: `${h}%` }}
                    />
                    <span
                      className="w-2.5 rounded-t-[3px] bg-[var(--moss)]"
                      style={{ height: `${Math.max(15, 100 - h)}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-[8px] border border-[var(--glass-border)] bg-[color-mix(in_oklab,var(--copper)_10%,transparent)] px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-2 font-medium text-[var(--foreground)]">
                <Lock size={13} className="text-[var(--copper)]" />
                Alice &amp; Bob Direct Thread
              </span>
              <Badge tone="neutral">Private</Badge>
            </div>
          </div>
        </section>

        {/* Core Capabilities */}
        <section id="capabilities" className="space-y-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.08em] text-[var(--copper)] uppercase">
              Capabilities
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-[var(--foreground)] uppercase sm:text-3xl">
              Everything your people team needs
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="hr-glass hr-stat-card">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold text-[var(--foreground)] uppercase">
                      {item.title}
                    </span>
                    <Icon
                      size={17}
                      className="text-[var(--copper)]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Role-Based Views */}
        <section id="roles" className="space-y-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.08em] text-[var(--copper)] uppercase">
              Role-Based Access
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-[var(--foreground)] uppercase sm:text-3xl">
              Tailored views for every seat
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ROLE_VIEWS.map((item) => (
              <div
                key={item.role}
                className="hr-glass flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-[var(--foreground)] uppercase">
                      {item.role}
                    </h3>
                    <UsersRound size={15} className="text-[var(--copper)]" />
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {item.summary}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-[var(--foreground)]/90">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2
                          size={13}
                          className="mt-0.5 shrink-0 text-[var(--moss)]"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Privacy & Security Architecture */}
        <section
          id="privacy"
          className="hr-glass grid grid-cols-1 gap-6 rounded-[12px] p-6 sm:p-8 lg:grid-cols-2"
        >
          <div>
            <p className="text-[11px] font-bold tracking-[0.08em] text-[var(--copper)] uppercase">
              Privacy &amp; Governance
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-[var(--foreground)] uppercase sm:text-3xl">
              Zero-override direct messaging
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Direct conversations are strictly scoped to their two
              participants. Neither Admins, HR Managers, nor department heads
              can view private threads, attachments, or message previews.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/45 p-4">
              <Lock size={16} className="text-[var(--copper)]" />
              <p className="mt-2 text-xs font-bold text-[var(--foreground)]">
                Participant-Only DMs
              </p>
              <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                Enforced in visibility checks, search, and dashboard previews.
              </p>
            </div>
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/45 p-4">
              <FileCheck2 size={16} className="text-[var(--copper)]" />
              <p className="mt-2 text-xs font-bold text-[var(--foreground)]">
                Authorized Attachments
              </p>
              <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                No public URLs; preview images/PDFs or download with nosniff.
              </p>
            </div>
          </div>
        </section>

        {/* Workflows */}
        <section id="workflows" className="space-y-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.08em] text-[var(--copper)] uppercase">
              How It Works
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-[var(--foreground)] uppercase sm:text-3xl">
              From invite to daily operations
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {WORKFLOW_STEPS.map((w) => (
              <div key={w.step} className="hr-glass p-5">
                <span className="font-display text-2xl font-extrabold text-[var(--copper)]">
                  {w.step}
                </span>
                <h3 className="font-display mt-2 text-lg font-bold text-[var(--foreground)] uppercase">
                  {w.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  {w.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="hr-glass flex flex-col items-start justify-between gap-4 rounded-[12px] p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--foreground)] uppercase sm:text-3xl">
              Ready to explore HRFlow?
            </h2>
            <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
              Switch between Admin, HR Manager, Department Head, and Employee
              views inside the live demo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/dashboard">
              <Button size="lg" className="rounded-[8px]">
                Open Live Demo
                <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="rounded-[8px]">
                Sign in
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] py-6 text-center text-xs text-[var(--muted-foreground)]">
        HRFlow · People &amp; Operations Suite
      </footer>
    </div>
  );
}
