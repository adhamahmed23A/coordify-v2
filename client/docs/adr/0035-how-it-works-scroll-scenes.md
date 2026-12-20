# ADR-0035: How it works steps as app screens played by the scroll

- **Status:** Accepted. Replaces the step illustrations of ADR-0034 (the timeline, copy and team stay)
- **Date:** 2026-12-14
- **Decision ids:** A34

## Context
ADR-0034 gave each How it works step a timed, looping illustration. The owner's review: the cards repeated the Features vocabulary, the motion was mechanical, they were small and empty, and the pieces inside didn't match the app's components. Two rounds of 3D work followed: an exploded, steeply tilted stack (step 1) and a pinned chat that flipped over (step 2). The owner kept "the 3D card" but rejected the rest. The motion trailed the scroll (a spring), stayed pinned too long, stuttered (React re-rendered on every scroll tick), and tilted so steeply that text skewed. They also asked for less animation and for every button, tab and field to be the app's own component.

## Problem
How do the four steps show the product convincingly, with calm motion tied to the scroll, built from the real UI kit?

## Alternatives considered
| Topic | Options | Chosen |
|---|---|---|
| Content | Stylized mock-ups (ADR-0034); **the app's own screens** | App screens: Members, Requirements chat, Diagram editor, Review, from shadcn `Card`, `Button`, `Badge`, `Avatar`, `Separator`, `InputGroup` and `Tabs` (line style) at normal sizes (owner) |
| Driver | Timed loops; spring-smoothed scroll scrub; pinned scrub; **beats at scroll points, 1:1** | Beats: the scroll's position picks the beat (forward going down, back going up), and CSS transitions animate each change. No spring, no pin, a handful of React renders per pass |
| 3D | Exploded stack at 52–58°; card flip; **a gentle tilt-in** | 10° tilt and 24px rise, 1:1 with the scroll, over the first 30% of the range, then flat |
| Amount | Several flourishes per step; **one story, one moment** | Each step plays its story once and ends on one moment (lanes of roles set, the requirements opened, version submitted, version approved) |

## Decision
- **`ScrollScene`** (`shared/components/animations/scroll-scene.tsx`): one wrapper for all four steps. Range: from the scene's top 15% into the viewport to its bottom a quarter up from the viewport's bottom, so it finishes fully in view. It tilts in, then passes `beat` (how many of its `beats` points the scroll has passed) to its render function. It is `aria-hidden` and `inert`, so the real buttons, tabs and fields inside never take focus or clicks. Under reduced motion it is flat and shows the last beat.
- **Screens** (`(marketing)/_components/how-it-works-section/`), each `.how-screen` (22rem, 24rem from md, 28rem from lg):

| Step | Screen | Beats |
|---|---|---|
| 1 `setup-scene.tsx` | Members card: Invite button, member rows (Avatar with presence ring, name, email, role Badge), a footer on per-project roles | Nora invited → joins as Requirements → Maya and Leo invited → join as Engineers |
| 2 `describe-scene.tsx` | Requirements chat: messages, attachments as small Cards, the InputGroup composer | Nora writes and attaches → AI thinks → AI asks → Nora answers → phrases marked → notification "Maya opened the requirements" |
| 3 `design-scene.tsx` | Diagram editor: header with presence avatars, status Badge and Submit; a floating toolbar panel; the diagram | AI drafting panel → nodes appear → edges draw in → Leo edits the Reminder job → Submit pressed → "v3 · In review" and a notification |
| 4 `review-scene.tsx` | Reviews: versions as vertical line Tabs (from wide cards), "Changes since version 2" (Added / Changed badges), the comment thread, Send back / Approve in the footer. No canvas, so it doesn't repeat step 3 (owner) | Version 3 opens → changes listed → Nora's comment → Maya's reply → Approve pressed → status Badge "In review" → "Approved" |

- **Design-system alignment:** floating panels and notifications use `surface-raised` + `border-strong` (`.how-panel`, `.how-toast`, D14/D15). Diagram nodes show palette slot + icon + label (`.how-node-tile`, § 3.3 Proposed values; the type → slot mapping here is for the illustration only, O1 stays open). Teammates are an Avatar with a presence-color ring (`TeamAvatar`, an outline, so flat). Tabs use the line variant. Text is the UI size (15px), not caption.
- **Added with the CLI:** `shared/ui/tabs.tsx` (stock; its `cn` import pointed at the `cn` package and now uses `@/shared/lib/utils` like every other stock file).
- **Removed:** the timed illustrations, `how-it-works-card.tsx`, the exploded stage, the pinned scrub and the spring token.
- `.how-timeline` added 25vh under the last step so its scene could finish while How it works was the last section on the page. Removed with ADR-0037: the Workspace section now follows it.

## Reasoning
Real screens show the product instead of a metaphor, and reuse the kit the app is built from (R2, R7). Tying beats to scroll points keeps the reader in control without trailing, pinning or per-frame rendering, which were the causes of "floaty", "stuck" and "choppy". A gentle tilt keeps the 3D entrance the owner liked without skewing text.

## Trade-offs and consequences
- **Design exception (landing only):** replaces ADR-0034's sixth exception: the scroll-linked tilt-in and the scripted beats (rows and messages appearing, highlighter sweeps, edges drawing by scale, a cursor gliding, pressed buttons, notifications). Decorative, reversible with the scroll, finished frame under reduced motion.
- Beats switch as the reader scrolls, so a fast scroll skips straight to later beats. That's intended: the screen always matches the scroll position.
- The notification and toolbar are hidden or moved on phone-width cards where they would cover the diagram.

## Amendment (2026-12-14): one look with the Features section
The owner asked for the two sections to match, and for steps 3–4 to use the app's components as they are:
- Every screen sits in `ScreenCard`: the Features card frame (`SpotlightSurface` around a transparent, ring-less `Card`, `.marketing-spotlight-card`). The Card is `inert`; `ScrollScene` itself no longer is, so the spotlight still follows the cursor.
- Panels inside the screens (toolbar, drafting status, comments, notifications) are plain stock `Card size="sm"`, not surface-raised; `.how-panel` is gone. Buttons use the stock default size, as on the auth pages, and are never shown disabled. Status badges use stock variants: "In review" `default`, "Approved" `outline` (as on the Features versions card).
- Shared by both sections: `TeamAvatar` (Avatar with a presence ring, now in `(marketing)/_components/`; the Features canvas uses it too), `.marketing-node-tile` (the Features canvas nodes now show their palette slot too), and line-style Tabs (the Features AI card switched to `variant="line"`).
- Step 4 became the Reviews screen above, so it no longer shows the same diagram as step 3. In step 2, Nora's messages carry no avatar (she is the one chatting), which also fixed the avatar ring clipped at the chat's edge.

## Amendment (2026-12-14): consistency pass
- The tilt-in numbers are a motion token, `MOTION.sceneTiltIn` (ADR-0026: motion numbers live in `MOTION`). The staggers inside the screens (marked phrases, listed changes, edges) use `MOTION.stagger`.
- Bug fix: a scene the page jumps to or past (a reload, a `#how-it-works` link, a fast jump) stayed on its first beat, because Motion only reported scroll progress for scenes near the viewport. The beat now comes from the scene's own box, measured once after layout and on every scroll and resize (`measureProgress` in `scroll-scene.tsx`); React still re-renders only when the beat changes. Motion keeps driving the tilt-in.
- Copy stays in content constants (A23): the composer's button labels and the screen-reader "Step" label moved out of the JSX. The example project's name is `MARKETING_PROJECT_NAME` (`(marketing)/constants/marketing-project-constants.ts`), shared with the Features chat card.
- Dead code removed: `BookingDiagram`'s `still` prop (reduced motion is handled by the global CSS rule) and `TeamAvatar`'s `style` prop. The single-use `.how-canvas` went back inline (`@container` is a utility), per ADR-0032.
