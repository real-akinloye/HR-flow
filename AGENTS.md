# HRFlow Project Rules (`AGENTS.md`)

## Stack
- **Framework**: Next.js (App Router)
- **Language**: TypeScript with `strict: true` (no `any`)
- **ORM / DB**: Prisma `6.19` (pin it; do **NOT** upgrade to 7+), MongoDB Atlas
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **Database migrations**: Use `prisma db push`, never `prisma migrate`.

## Directory Structure
- `src/app/` — App Router routes, layouts, pages, and route handlers
- `src/modules/<feature>/` — Feature-specific services, `queries.ts`, Zod schemas, and feature components
- `src/lib/` — Shared infrastructure: `auth`, `db`, `permissions`, `storage`, `validation`, `mock`
- `src/types/` — Shared view types matching `prisma/schema.prisma` (no secret fields)
- `src/components/` — Reusable UI primitives and layout components

## State & Data Fetching
- Use Server Components for server data; local state for UI.
- No global state store without a stated reason.
- Frontend-first phase: pages get data only through async functions in `src/modules/<feature>/queries.ts`, backed by `src/lib/mock`, so the backend can replace them without changing the UI. No `fetch` calls or mock imports inside components.

## Security
- Every server action and route handler authenticates, authorizes, and validates input itself.
- Hiding a button or redirecting is not authorization.
- Never return password hashes, invite token hashes, or session token hashes.
- Never commit secrets.

## Privacy & Messaging
- **DIRECT** conversations are visible only to the two participants. No Admin, HR, or department head override.
- This privacy rule also covers their attachments, search, dashboard "recent messages", and activity logs.
- **DEPARTMENT** messages (`EMPLOYEE_DEPARTMENT`, `DEPARTMENT_DEPARTMENT`) are visible to members of participating departments, their heads, and heads of ancestor departments.
- Only a department's own head may send on its behalf (`canSendAsDepartment`).

## Working Style
- Work in small steps.
- After each task, run `typecheck`, `lint`, and `build`, and fix any failures.
- Explain each design decision in 2-3 lines and append it to `docs/decisions.md`.
- Never claim something works unless you ran it.
