# ADR-0004: Feature folders + shared, with enforced boundaries

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A4, A17, A18, A19, A20

## Context
The repo already had `src/shared/ui` and `src/shared/lib`. The app has about ten distinct features.

## Problem
How should frontend code be organized, and how strictly?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| Feature-Sliced Design | Very structured; strong signal | Learning curve and ceremony (widgets/entities layers) |
| **Feature folders + shared** | Simple, clear ownership, scales well enough | Fewer built-in rules, so they need enforcing |
| Boundaries by convention only | No setup | Erodes over time |
| **Boundaries enforced by ESLint** | Mistakes fail CI | Lint setup |
| PascalCase component files | Common in React | Mixed with shadcn's kebab-case files; case bugs between Windows and Linux |

## Decision
- `src/app` handles routing only. `src/features/<feature>/` has a public `index.ts`. `src/shared/` holds generic code.
- Imports flow one way: `app → features → shared`. Cross-feature imports go only through `index.ts`. **ESLint enforces this.**
- **kebab-case** for all file names.
- Design tokens live in `src/shared/styles/globals.css`.

## Reasoning
Clear ownership with little ceremony. Enforcement keeps the structure honest over time, which is what makes it credible as a portfolio piece.

## Trade-offs and consequences
- The ESLint mechanism is chosen at implementation (open item O7).
- Moving `globals.css` also fixes the `components.json` path mismatch (I1).
- See [folder-structure.md](../folder-structure.md) for the details.
