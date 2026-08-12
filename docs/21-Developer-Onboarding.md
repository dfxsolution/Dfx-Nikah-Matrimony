# 21-Developer-Onboarding

## Folder Structure Conventions
- `src/app/` — App Router Page components.
- `src/stores/` — State Management (Zustand).
- `src/repositories/` — Data Access layer (swap out when backend is integrated).
- `src/services/` — Business logic layers and third-party adapters.
- `src/components/shared/` — Reusable, atomic design components.

## Quality Standards
All commits must pass:
1. `npm run lint` — Zero syntax warnings/errors.
2. `npx tsc --noEmit` — Strict TypeScript checking.
3. `npm run build` — Production compilation check.
