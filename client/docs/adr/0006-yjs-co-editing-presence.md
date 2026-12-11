# ADR-0006: Yjs for co-editing and presence

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A6, T3

## Context
Co-editing and presence are core features (R4). Real-time infrastructure must be self-hosted (T3).

## Problem
Which engine merges simultaneous edits without conflicts and carries presence?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Yjs** | Most mature CRDT; huge ecosystem; built-in awareness (presence); offline support; self-hostable servers (Hocuspocus, y-websocket) | Requires a binding layer to React Flow |
| Automerge | JSON-like model, Rust/WASM core | Smaller React-canvas ecosystem; heavier bundle |
| Loro | Very fast; built-in history | Young ecosystem |

## Decision
**Yjs.** One `Y.Doc` per diagram, with nodes and edges in `Y.Map`s. **Awareness** carries cursors, selections, names and presence colors. The server runs next to NestJS.

## Reasoning
It is the most proven option for self-hosted collaboration, and presence comes built in.

## Trade-offs and consequences
- A custom binding syncs React Flow ⇄ Y.Doc (`features/diagrams/canvas/yjs-binding.ts`).
- Whether the server is Hocuspocus or y-websocket is the backend's choice, and the frontend provider follows it (open item O4).
- Version snapshots (R20) are created from the doc state by the backend.
- Offline edits merge automatically on reconnect.
