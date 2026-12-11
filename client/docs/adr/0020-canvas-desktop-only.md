# ADR-0020: Canvas editor and review are desktop-only

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** R23, R25, D20

## Context
The app is desktop-first (R3). The canvas uses floating panels (D14). Reviewers also view the diagram on the canvas.

## Problem
What happens to the canvas on smaller screens?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| Full editing everywhere | Works on every device | Touch canvas editing is costly to do well |
| View + comment on small screens | Mobile review is possible | Extra responsive canvas work |
| **Desktop only for the canvas** | Focused scope | No reviewing or approving on phones (accepted, R25) |

Width threshold options: **1024px** (small laptops, large tablets in landscape) or 1280px.

## Decision
The canvas editor and review view render at **≥1024px**. Below that, `DesktopOnlyGate` shows a "use a desktop" notice. Everything else stays responsive.

## Reasoning
It keeps effort on the core collaborative experience. The owner accepted the review limitation.

## Trade-offs and consequences
- Notifications about reviews on mobile lead to the gate notice, which should offer the project chat as an alternative.
