# Coordify Frontend Documentation

This folder is the **single source of truth** for how the Coordify frontend is designed and built.
Every decision here was discussed and approved during discovery (gates 1–4, approved 2026-12-11).
If code and docs disagree, the docs win until a new ADR changes them.

## Documents

| Document | What it answers |
|---|---|
| [product-context.md](product-context.md) | What Coordify is, who uses it, the journeys and screens. Requirement ids: R1–R29 |
| [app-layout.md](app-layout.md) | The signed-in app's shell (sidebar, top bar) and every page in it: contents, roles, routes (ADR-0036) |
| [design-system.md](design-system.md) | Visual identity, tokens, typography, motion, component specs and states, accessibility |
| [architecture.md](architecture.md) | How the app is built: data flow, routing, state, real-time, auth, AI, errors, testing |
| [folder-structure.md](folder-structure.md) | Where code goes, what each directory owns, and the import rules |
| [implementation-guidelines.md](implementation-guidelines.md) | Step-by-step rules for writing features, components, hooks, forms and tests |
| [adr/](adr/README.md) | One Architecture Decision Record for each significant decision |

## Decision ids

The docs cite decisions by id so that each rule can be traced back to the decision that produced it:

| Prefix | Meaning | Defined in |
|---|---|---|
| R | Product requirement (Gate 1) | product-context.md |
| T | Technical constraint (Gate 2) | architecture.md § Technical constraints |
| D | Design decision (Gate 3) | design-system.md |
| A | Architecture decision (Gate 4) | architecture.md |
| ADR-NNNN | Recorded decision with alternatives and reasoning | adr/ |

## Approval status

| Gate | Scope | Status |
|---|---|---|
| 1 | Product understanding | ✅ Approved 2026-12-11 |
| 2 | Technical environment | ✅ Approved 2026-12-11 |
| 3 | Design system | ✅ Approved 2026-12-11 |
| 4 | Frontend architecture | ✅ Approved 2026-12-11 |
| 5 | Final documentation (these files) | ⏳ Awaiting review |

Some details were not discussed one by one during discovery, such as exact semantic color values, illustration style rules and per-component specs.
Those are marked **Proposed** in the text and become final with Gate 5 approval.

## Changing a decision

1. Never edit an accepted decision silently.
2. Write a new ADR from [adr/template.md](adr/template.md) that explains the conflict, the options and the recommendation.
3. Once the project owner approves it, mark the old ADR as `Superseded by ADR-NNNN` and update the affected documents in the same change.
4. New conventions, libraries or dependencies always need approval first.

## Open items (not yet decided)

| # | Item | Notes |
|---|---|---|
| O1 | Diagram element types, and which palette slot each one gets | Needed before the canvas node library is built ([design-system.md § Diagram palette](design-system.md#33-diagram-palette-d7)) |
| O2 | Final oklch values | Core and status tokens checked 2026-12-11. All text pairs pass AA after small light-mode adjustments (muted-foreground, solid success and info). Input borders were darkened to ≥3:1 (WCAG 1.4.11). Presence palette implemented and checked 2026-12-12 (white labels 4.95–5.98:1). Still open: the diagram palette, checked when it's implemented |
| O3 | Deployment target | T5: keep the architecture host-agnostic (Vercel or self-hosted Docker) |
| O4 | Yjs server flavor (Hocuspocus or y-websocket) | The backend decides; the frontend provider follows |
| O5 | NestJS must stream the AI SDK UI message format | Backend requirement from A12 / ADR-0011 |
| O6 | Toast library | Placement is decided (bottom-right). The library is not; shadcn's default is Sonner |
| O7 | ESLint mechanism for import boundaries | The rule is decided (A19); the plugin or config is chosen at implementation |
| O8 | Repo fixes I1–I4 | Scheduled for the start of implementation (T11). See [architecture.md § Known repo issues](architecture.md#known-repo-issues) |
| O9 | Chart library | Needed before Home, Insights and Project overview are built ([app-layout.md](app-layout.md) S1, S4, S8, ADR-0036). A new dependency, so it needs approval |
