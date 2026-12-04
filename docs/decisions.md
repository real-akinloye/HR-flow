# HRFlow Design Decisions

## 2026-12-04: Frontend-first architecture with query boundary
- **Decision**: Define non-secret view types in `src/types/` matching `prisma/schema.prisma` and isolate all data access behind async functions in `src/modules/<feature>/queries.ts` reading from `src/lib/mock/`.
- **Why**: This keeps UI components completely decoupled from mock data and lets us swap in Prisma queries and Server Actions later without rewriting page or component code.

## 2026-12-04: Dev-only role switcher via React context / URL-persisted state
- **Decision**: Provide a client-side dev-only role switcher (`ADMIN`, `HR_MANAGER`, `EMPLOYEE`, and `Department Head` toggle) in the top bar for previewing role-gated navigation and views during frontend development.
- **Why**: Allows rapid visual verification of every role's UI and privacy boundaries before backend session auth is wired, while clearly marking it as display-only and not security.

## 2026-12-04: Classic Espresso palette & sharp-edge grotesk typography
- **Decision**: Use a warm espresso/umber (`#5C3A21` / `#1F1713`) and alabaster (`#FAF8F5`) palette with sharp `2px–4px` radii, `Space Grotesk` display headings, `Archivo` body text, and `IBM Plex Mono` for data values.
- **Why**: Creates a classic, architectural business aesthetic with high readability, clear visual hierarchy, and consistent styling across all shared primitives.
