# HRFlow — HR & Internal Communication Management Platform

HRFlow is a full-stack HR, attendance, leave workflow, and internal messaging platform built with **Next.js App Router**, **TypeScript**, **Prisma 6.19**, **MongoDB Atlas**, **Tailwind CSS**, and **Zod**.

---

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/real-akinloye/HR-flow.git
   cd HR-flow
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and add your MongoDB Atlas connection string (including the `/hrflow` database name before `?`):
   ```bash
   cp .env.example .env
   ```

4. **Configure MongoDB Atlas**
   - Create an M0 cluster in MongoDB Atlas.
   - Add a database user (`SCRAM`) and allow your IP in **Network Access**.
   - Paste the `mongodb+srv://...` URI into `.env`.

5. **Push Prisma schema & seed the database**
   ```bash
   pnpm db:push
   pnpm db:seed
   ```

   ### Demo Credentials
   All seeded accounts share the demo password **`Admin1234!`**:

   | Name | Email | Role | Department |
   |---|---|---|---|
   | Adaobi Okafor | `adaobi@hrflow.dev` | `ADMIN` | Executive (Head) |
   | Tunde Bakare | `tunde@hrflow.dev` | `HR_MANAGER` | People & Operations (Head) |
   | Alice Mensah | `alice@hrflow.dev` | `EMPLOYEE` | Engineering (Head) |
   | Bob Adeyemi | `bob@hrflow.dev` | `EMPLOYEE` | Engineering |

6. **Start the development server**
   ```bash
   pnpm dev
   ```

7. **Run checks, tests, and production build**
   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   pnpm build
   ```

---

## Environment Variables

Only variables actually used by the application are listed in `.env.example`:

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | MongoDB Atlas connection string (`mongodb+srv://.../hrflow?...`) |
| `STORAGE_DIR` | No | Local private directory for message attachments (defaults to `.storage/`) |
| `NEXT_PUBLIC_APP_URL` | No | Base URL used inside invite emails (defaults to `http://localhost:3000`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | No | SMTP credentials for emailing employee activation invites |

---

## Architecture Explanation

### Application Architecture & Folder Structure
- `src/app/` — App Router pages (`(auth)` for `/login`, `/register`; `(dashboard)` for `/dashboard`, `/employees`, `/departments`, `/attendance`, `/leave`, `/messages`, `/activity`) and REST route handlers under `src/app/api/`.
- `src/modules/<feature>/` — Feature-scoped Zod schemas (`schemas.ts`), query boundaries (`queries.ts`), and server business logic (`service.ts`).
- `src/lib/` — Shared infrastructure: `auth/` (`crypto.ts`, `session.ts`, `api.ts`), `db/prisma.ts`, `permissions/visibility.ts`, `storage/local.ts`, `mock/data.ts`.
- `src/components/` — Reusable UI primitives (`src/components/ui/`) and layout shell (`src/components/layout/`).
- `src/types/` — Non-secret view types matching `prisma/schema.prisma`.

### Authentication & Authorization
- **Database Sessions**: Passwords are hashed with `bcryptjs` (12 rounds). Login creates a 32-byte random token stored in an `httpOnly`, `sameSite=lax` cookie (`hrflow_session`), while only its SHA-256 `tokenHash` is persisted in `Session` with a 7-day expiry.
- **Invite Activation**: Admins/HR create employees and generate an expiring hashed invite token (`inviteTokenHash`, `inviteExpiresAt`). Employees activate their account at `/register`.
- **Deactivation**: Deactivating an employee sets `status = DEACTIVATED`, deletes all active `Session` records, clears `headId` on any headed departments, and preserves all historical attendance, leave, message, and activity records.
- **Server-Side Enforcement**: Every API route handler validates input with Zod and enforces `requireApiUser()` / `requireApiRole()` independently of UI visibility. HR Managers are explicitly blocked from creating, editing, or promoting `ADMIN` accounts.

### Department Hierarchy
- Departments store both `parentId` and a materialized `ancestorIds` array (root-first).
- `canMoveDepartment` blocks self-parenting and descendant cycles.
- Moving a department updates the department and all its descendants (`ancestorIds: { has: departmentId }`) inside a single `prisma.$transaction`.

### Attendance & Leave
- **Attendance**: Uses `Africa/Lagos` day keys (`YYYY-MM-DD`) and relies on the `@@unique([employeeId, day])` index to reject duplicate clock-ins (`409 Conflict`). Queries for active/unclosed shifts match both `clockOut: null` and missing `clockOut` (`isSet: false`).
- **Leave**: Submissions validate date ordering, check for overlapping `PENDING`/`APPROVED` requests, and increment `Employee.leaveVersion` inside `prisma.$transaction` to prevent concurrent submission races. Only `PENDING` requests can transition, self-approval is blocked, and rejections require a review note.

### Messaging & Private File Attachments
- One unified `Conversation` / `Message` / `Attachment` model handles `DIRECT`, `EMPLOYEE_DEPARTMENT`, and `DEPARTMENT_DEPARTMENT` threads with deterministic `Conversation.key` values.
- **Privacy**: `canViewConversation` strictly isolates `DIRECT` conversations to their two participants—no Admin, HR Manager, or department head override. Department threads are visible to members, department heads, and ancestor heads. Only a department's own head can send on its behalf (`canSendAsDepartment`).
- **Attachments**: Files are validated by magic-byte content inspection and size (5 MB max), saved under random UUID keys in private storage (`.storage/`), and served only through `/api/attachments/[id]` after `canViewConversation` authorization with `X-Content-Type-Options: nosniff`.

### State Management & Storage Decisions
- Server state is fetched on the server/API boundary; UI state stays local to components (with a lightweight React Context for the display-only dev role switcher). No global Redux/Zustand store is needed.
- Local private filesystem storage (`.storage/`) keeps attachments simple to run locally while remaining behind a clean adapter (`src/lib/storage/local.ts`) ready for S3-compatible object storage.

---

## Assumptions, Tradeoffs & Improvements

- **Assumptions**: Organization timezone is `Africa/Lagos`; invite links are shared out-of-band in the UI rather than via an external SMTP provider; the dev role switcher in the top bar is strictly for UI preview and does not bypass server-side session authorization.
- **Tradeoffs**: Materialized `ancestorIds` on `Department` makes ancestor/descendant permission checks `O(1)` at read time at the cost of a multi-document transaction on rare department moves; polling/manual refresh is used instead of WebSockets to keep deployment stateless.
- **Improvements**: Remove the Admin/HR `"View as"` role switcher (or replace it with audited server-side impersonation) because client-side role previewing does not change the underlying `hrflow_session` cookie — so API calls still execute as the signed-in Admin/HR user rather than the previewed role. Also add S3-compatible object storage for production attachments, cursor-based pagination UI for long message threads, and realtime updates via Pusher/Socket.io.
