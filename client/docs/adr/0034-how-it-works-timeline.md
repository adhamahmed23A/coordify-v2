# ADR-0034: How it works section on an Aceternity scroll timeline

- **Status:** Accepted. Its step illustrations are replaced by ADR-0035 (the timeline, copy, team and shared-code layout stay)
- **Date:** 2026-12-14
- **Decision ids:** A33

## Context
The navbar, the mobile nav and the hero's "See how it works" button already link to `#how-it-works`, but the section was an empty stub. The Features section (ADR-0029, ADR-0030) shows what Coordify *can do*, card by card. This section has to show the *journey*: how the two user groups (R1) hand work to each other, from a new project to an approved design (J1–J4). It follows the Features section's styling pattern and the landing animation rules, and it should impress (R2, R7).

## Problem
How do we tell a four-step journey on the landing so it doesn't repeat the Features bento, using the allowed animation libraries (ADR-0030) and keeping the flat (D11), illustration (D22), motion (D12) and accessibility (R19) rules?

## Alternatives considered
| Topic | Options | Chosen |
|---|---|---|
| Layout | Sticky stage (one product window that changes per step); **scroll timeline**; four steps linked by beams | Scroll timeline (owner, 2026-12-14): it reads the same on phones and gives every step its own card |
| Component | **Aceternity `Timeline`** (Motion only); a hand-built timeline | Aceternity, vendored by ADR-0030's rules |
| Steps | 3 (J2–J4); **4 (J1–J4)**; 5 (review and approval split) | 4 (owner) |
| Beam growth | Upstream: animate `height` to a height measured once | **`scaleY` from the top** on a line that spans the list: transforms only (D12), and the one-time measure went stale as fonts and illustrations loaded |

## Decision
**Section**
- `(marketing)/_components/how-it-works-section/how-it-works-section.tsx`: `id="how-it-works"`, the shared `SectionHeading` ("Four steps, two teams, one diagram") and the copy in `HOW_IT_WORKS_SECTION_CONTENT` (A23).
- `how-it-works-timeline.tsx` renders the steps on the vendored `Timeline` (`shared/components/animations/timeline.tsx`). A `--primary` beam fills the line as the page scrolls. Each step's title (`h3`, with a screen-reader "Step n:") and one sentence of copy (`.marketing-body`) stay pinned below the header beside its card (`.how-step-sticky`). The step number on the line (`.how-step-marker`) lights up as the step reaches the beam's tip: a `--primary` disc fades in over it, driven by a CSS scroll timeline (`animation-timeline: view()`), opacity only. Browsers without scroll timelines show the neutral number.
- `how-it-works-card.tsx`: the Features card shell (`FadeUp inView` → `SpotlightSurface` → transparent, ring-less shadcn `Card`), holding only the `aria-hidden` illustration area (`.how-illustration`, 16rem, 20rem from `lg`).

**Steps and illustrations** (one project team in all four, `MARKETING_TEAM` in `(marketing)/constants/marketing-team-constants.ts`: You as Owner, Nora for Requirements, Maya and Leo as the Features canvas card's engineers, each in their presence color, D18)

| # | Step | Illustration | Library pieces |
|---|---|---|---|
| 1 | Set up your project (J1, R14–R16) | Members panel: three emails are typed in turn, a role is picked, Invite is pressed, and each person joins the list and the avatar group with the live-change highlight | Magic UI `TypingAnimation` |
| 2 | Describe what you need (J2, R12, R24, R26) | Nora's message and two files flow into the AI along beams; it reads them, and the transcript reaches Maya ("is reading"). On narrow cards the hops stack top to bottom | Magic UI `AnimatedBeam`, React Bits `LatticeLoader` |
| 3 | Engineers design it live (J3, R10, R20, R22) | A dot-grid canvas: Maya presses "Draft with AI", the nodes appear and the edges draw in, Leo edits a node, Maya submits and the header shows "v3 · In review" | React Bits `LatticeLoader`, CSS (edges scale in) |
| 4 | Review and approve (J4, R13, R21) | The frozen v3: Nora pins a comment, Maya replies, the Owner presses Approve and the badge turns "Approved" | CSS |

- Steps 3 and 4 share `booking-diagram.tsx`: five shadcn `Card size="sm"` nodes on a fixed 26rem × 13rem stage, scaled to the card in steps by container queries (`.how-canvas`, `.how-stage`), over the static dot grid. Edges are 1.5px lines that draw in by scaling along their axis (`.how-edge`), so no path-length animation is needed. Cursors are the shared `PresenceCursor` (below).
- Scripts run on `useBeatScript` (`(marketing)/hooks/use-beat-script.ts`), only while on screen, and restart on return. Under reduced motion each illustration shows its finished frame, and the timeline's beam is drawn in full (`isStatic`).

**Shared with the Features section** (ADR-0032 scope: used by both sections, so named once at the route-group level)
- `_components/` holds components only (owner, 2026-12-14). Shared non-component code sits beside it, in folders without an underscore:
  - `(marketing)/constants/`: one narrow file per topic, named `marketing-<topic>-constants.ts`, with constants prefixed `MARKETING_` and a header naming the sections that use them: `marketing-ai-voice-constants.ts` (`MARKETING_AI_THINKING_MS`, `MARKETING_AI_THINKING_LOADER`, `MARKETING_AI_STREAM`), `marketing-team-constants.ts` (`MARKETING_TEAM`), `marketing-script-constants.ts` (`MARKETING_SCRIPT_FADE_MS`, `MARKETING_TYPING`), `marketing-project-constants.ts` (`MARKETING_PROJECT_NAME`, the example project every card and step uses).
  - `(marketing)/hooks/use-beat-script.ts`: `useBeatScript(ref, SCRIPT, stillBeat)` returns the current `step` and `reached(beat)`, so the illustrations no longer re-declare those helpers or the reduced-motion still frame.
- Moved up from `features-section/` to `(marketing)/_components/`: `ai-avatar.tsx`.
- Shared from the start, in `(marketing)/_components/`: `presence-cursor.tsx` (`PresenceCursor`, `.marketing-cursor`). The Features canvas card uses it and `MARKETING_TEAM` (owner, 2026-12-14), in place of its own cursor and color map. Its slower glide and drag timing come from `--cursor-travel` / `--cursor-drag` on `.features-canvas`.
- Renamed in `(marketing)/styles.css`: `.features-appear` → `.marketing-appear`, `.features-frameless` → `.marketing-frameless`, `.features-panel-content*` → `.marketing-panel-content*`, `.features-canvas-dots` → `.marketing-canvas-dots` (it now carries its own dot tokens), `.features-canvas-live` → `.marketing-live`. New: `.marketing-spotlight-card` (the transparent, ring-less `Card` inside `SpotlightSurface`).
- Section-only classes are `.how-*`: `.how-scene` (end-of-round fade), `.how-reveal` (always laid out, shown from its beat), `.how-press` (a scripted button press; both renamed `.marketing-reveal` / `.marketing-press` by ADR-0037), plus the canvas, stage and edge classes above.

**Timeline adaptations** (each marked `Coordify:` in the file header): no demo header or built-in typography (`title` takes any node); token colors; `scaleY` beam; the caller's sticky offset and `z-10` (below the header); an optional per-entry `marker`, top-aligned; `isStatic`; spacing tokens.

## Reasoning
The timeline turns the page's "See how it works" promise into the product's real flow, step by step, while Features stays the capability tour. One recurring team across the steps, and the same diagram moving from draft to review, make the four cards read as one story. Everything runs on Motion or CSS, which the page already loads, so no package is added. The scroll beam and the lit numbers tie the illustrations to the reader's own scrolling.

## Trade-offs and consequences
- **Design exception (landing only, the sixth; design-system § 8):** the scroll-linked beam on the timeline, the step numbers lighting up, and the illustrations' scripted loops (typing, beams, edges drawing in, cursors, button presses). They are decorative, run only on screen, and rest on a finished frame under reduced motion. Don't reuse them in the app.
- **Scroll timelines** aren't in every browser yet (Firefox). There the step numbers stay neutral: nothing depends on them.
- **Sticky titles** need no `overflow` other than `visible` on the timeline's ancestors. Wrapping the section in a clipping container would break them.
- **Bundle:** six more small client components on the landing. All are below the fold.
- The illustrations are stylized mock-ups and must not show features Coordify doesn't have.
