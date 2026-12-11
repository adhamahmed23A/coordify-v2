# ADR-0011: AI in NestJS, consumed with Vercel AI SDK UI

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A12, T9

## Context
The AI features are the requirements chat (R12) and the engineer tools: draft, suggestions, review, explain (R22). AI runs in NestJS, and keys stay server-side (T9).

## Problem
How does the frontend consume streamed AI responses?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Vercel AI SDK UI hooks** | Message state, streaming, tool calls, stop and retry handled | NestJS must emit the SDK's stream format |
| Custom SSE hook | Full control, no dependency | More code to get right |
| Over Socket.IO | Reuses the connection | Unusual; per-request cancel and retry are harder |

## Decision
**AI SDK UI hooks** (`useChat` etc.) pointed at NestJS endpoints, with credentials included.

## Reasoning
It is a robust streaming chat UX for little code, which leaves the effort for the product-specific parts.

## Trade-offs and consequences
- **Backend requirement:** NestJS streams the AI SDK UI message format (open item O5).
- AI-drafted diagrams are applied to the Y.Doc in one transaction, so they appear at once and undo in one step.
- AI suggestions are applied only when the user accepts them.
