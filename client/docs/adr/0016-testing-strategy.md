# ADR-0016: Testing strategy

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A22, T10

## Context
Unit/component tests, end-to-end tests and a component workshop are all wanted (T10). The backend isn't built yet. The accessibility target is WCAG AA (R19).

## Problem
Which tools cover which layers, how is the API mocked, and how is accessibility checked automatically?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| MSW for API mocking | One set of handlers for tests, Storybook and dev | Extra dependency and setup |
| **Module mocks (`vi.mock`)** | No extra dependency | Storybook and local dev get no fake backend |
| axe in Storybook + Playwright | Page-level checks | More setup |
| **Storybook a11y addon only** | Per-component checks, simple | No automated page-level scans |

## Decision
- **Vitest + React Testing Library** for units and components, with `vi.mock` for API modules, colocated.
- **Playwright** for J1–J4, including two-context co-editing, in `tests/e2e/`.
- **Storybook** in both themes, with the **a11y addon** as the automated accessibility check.

## Reasoning
It covers every layer with the least tooling. The owner chose not to add MSW or page-level axe scans.

## Trade-offs and consequences
- Page-level accessibility is checked manually (keyboard and screen reader) during reviews.
- Storybook stories receive data through props or mocked modules, not through a fake network.
