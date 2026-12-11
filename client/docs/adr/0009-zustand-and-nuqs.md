# ADR-0009: Zustand for client UI state, nuqs for URL state

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A10, A14

## Context
Beyond server data (Query) and diagram content (Yjs), the app has UI state (active tool, open panels, sidebar) and shareable state (tabs, filters, selected node, open comment thread).

## Problem
Where do client-only state and URL state live?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Zustand** | Small stores; selector re-renders; usable outside React | Another library |
| Jotai | Granular atoms | Different mental model |
| Context + useState only | No dependency | Re-render churn at canvas scale |
| **nuqs** | Type-safe search-param hooks for the App Router | Small dependency |
| Native `useSearchParams` | No dependency | Boilerplate and hand-written parsing |

## Decision
**Zustand** for small per-feature UI stores. **nuqs** for URL state.

## Reasoning
Both are small and explicit, and they perform well where the canvas needs it.

## Trade-offs and consequences
- Server data is never copied into Zustand, and diagram content never goes into Zustand.
- State that should survive a reload or be shareable by link goes in the URL.
- nuqs needs its App Router adapter in the root providers.
