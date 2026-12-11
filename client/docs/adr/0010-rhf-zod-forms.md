# ADR-0010: React Hook Form + Zod

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A11

## Context
The forms (sign-in/up, invite, project settings, comments) submit from the browser directly to NestJS (ADR-0001).

## Problem
Which form and validation approach?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **React Hook Form + Zod** | Most common pairing; shadcn field components are built for it; Zod is reusable for runtime checks | Two libraries |
| TanStack Form + Zod | Fully type-safe | Smaller ecosystem |
| Native forms + `useActionState` | No library | Suited to Server Actions rather than direct calls to NestJS |

## Decision
**React Hook Form + Zod** (`zodResolver`), with shadcn field components. Server `fieldErrors` are mapped onto fields.

## Reasoning
It fits the browser-to-NestJS mutation path and shadcn, and Zod also validates socket payloads and URL params.

## Trade-offs and consequences
- Schemas live in `features/<f>/schemas/`, with types inferred from them.
