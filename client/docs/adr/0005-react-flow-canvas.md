# ADR-0005: React Flow as the canvas engine

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A5

## Context
The design artifact is an architecture diagram on a canvas (R10), with typed elements (service, database, queue…) and connections.
It must use the design system (D7) and support co-editing (ADR-0006).

## Problem
Which canvas engine?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **React Flow (@xyflow/react)** | MIT; built for node/edge graphs; nodes are React components; pairs well with Yjs | No freehand drawing; very large graphs need care (DOM-based) |
| tldraw SDK | Polished whiteboard | Production license or watermark; own sync engine; opinionated UI |
| Excalidraw | MIT, familiar | Sketchy style; own collaboration protocol; little UI control; untyped shapes |
| Custom canvas (Konva/PixiJS) | Total control | Months of editor work |

## Decision
**React Flow.** Each element type is a React node component styled with design tokens and the diagram palette.

## Reasoning
It fits typed architecture diagrams exactly, keeps the design system intact, has no licensing cost, and puts the effort into collaboration rather than editor basics.

## Trade-offs and consequences
- There is no freehand drawing or sticky notes. Adding them later would need a new ADR.
- Performance with large diagrams has to be watched (memoized node components, viewport-only rendering).
- React Flow state is a projection of the Y.Doc, not the source of truth.
