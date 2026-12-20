# ADR-0019: 15px base by redefining the Tailwind type scale

- **Status:** Superseded by ADR-0022
- **Date:** 2026-12-11
- **Decision ids:** D9, D24

## Context
The chosen base text size is 15px (D9). Tailwind's defaults are `text-sm` = 14px and `text-base` = 16px, and shadcn components use `text-sm` as normal text.

## Problem
How is a 15px base implemented?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Redefine the whole scale** (xs 12, sm 13, base 15, lg 17, xl 20, 2xl 24, 3xl 30) and edit components to use `text-base` | Names stay honest | A one-time edit per shadcn component |
| Remap `text-sm` to 15px | No component edits | "sm" no longer means small, which confuses readers |

## Decision
Redefine the scale in `@theme`. Change shadcn components' normal-text `text-sm` to `text-base`.

## Reasoning
Readable, honest naming for everyone who works on the code later.

## Trade-offs and consequences
- Every newly added shadcn component must be adjusted (implementation guidelines § 3).
