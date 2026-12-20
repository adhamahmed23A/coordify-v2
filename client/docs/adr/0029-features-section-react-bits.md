# ADR-0029: React Bits illustrations inside the landing Features cards

- **Status:** Accepted. Its dependency limit ("Motion or zero-dependency only") is amended by ADR-0030, which also allows Aceternity UI and Magic UI. The planned `#collaboration` section it mentions was replaced by the Workspace section (ADR-0037)
- **Date:** 2026-12-12
- **Decision ids:** A28

## Context
The landing page gets a Features section (`#features`, already linked from the navbar). The owner chose four cards, each showing one core capability:

| Card | Requirement |
|---|---|
| Requirements chat | R12, R24: non-technical users describe their needs to an AI chat, and the transcript is the requirements |
| AI for engineers | R22: draft a diagram, suggest, review, and explain it in plain language |
| Versions | R20: submitting creates a versioned snapshot while the draft keeps changing |
| Live canvas | R10, R4: the diagram is built together on a live canvas |

The owner wants the illustration inside each card animated with React Bits components. Collaboration details (chat, notifications, presence) belong to the later `#collaboration` section.

## Problem
How do we animate the card illustrations with React Bits without new dependencies, and while keeping the flat (D11), illustration (D22), motion (D12) and accessibility (R19) rules?

## Alternatives considered
| Topic | Options | Chosen |
|---|---|---|
| Cards | Six (adds Review & approval, Roles per project), **four** | Four (owner's choice) |
| Dependencies | **Motion + zero-dependency components only**; also GSAP (`TextType`, `AnimatedContent`, `SplitText`); also GSAP + Hugeicons (`AnimatedList`, `CardSwap`, `MagicBento`) | Motion + zero-dependency: no new package, and no second icon set next to lucide (ADR-0021) |
| Layout | **Two-row bento, three columns**, 2×2 equal grid | Bento: the chat and canvas illustrations need the wide slots |
| Card shell | **Stock shadcn `Card`**, a hand-built card (`bg-card` + `border`), React Bits shells (`SpotlightCard`, `MagicBento`, `BorderGlow`) | shadcn `Card`: the owner's shadcn-first rule (ADR-0017 amendment), and it is already flat through the compatibility layer. The React Bits shells add glows and shadows (D11). The animation lives inside the card |

## Decision
**Components per card**

| Card | Slot from `lg` | React Bits inside | Dependency |
|---|---|---|---|
| Requirements chat | Row 1, wide (2 columns) | A chat window (shadcn `Card size="sm"` with a `Badge`) playing two exchanges in turn: `BlurText` resolves each message word by word, and `LatticeLoader` shows "Thinking" with a timer before the AI replies. AI messages start with a shadcn `Avatar` (lucide `Sparkles` fallback) | `motion` / none |
| AI for engineers | Row 1, narrow | An AI assistant panel (shadcn `Card size="sm"`, `Avatar`, `Badge`). `RotatingText` in the badge cycles Draft → Suggest → Review → Explain every 4s. `DecryptedText` resolves each mode's result; in Explain, a technical line becomes plain language. A line-art mini diagram shows each mode acting on the design (opacity and stroke-color changes only) | `motion` |
| Versions | Row 2, narrow | `Stack` (`layout="deck"`: three version sheets, each a shadcn `Card` `size="sm"` with a `Badge` and a mini diagram that grows per version; the front sheet tucks to the back every 3s) | `motion` |
| Live canvas | Row 2, wide (2 columns) | `DotGrid` (the canvas grid ripples under your cursor; click shockwave; neutral dots, no glow) under a small diagram of shadcn `Card size="sm"` nodes on a fixed stage, scaled down with container queries. Two teammates (presence colors, name pills, an `AvatarGroup`) play an ~11s co-editing script: a selection, a drag and a new node, each with the live-change highlight | none |

**Vendoring**
- Each component is copied from React Bits (TypeScript + Tailwind variant) to `shared/components/animations/<kebab-name>.tsx`, with the header comment and `eslint-disable` used for `LogoLoop` (ADR-0027). It stays third-party code: its behavior isn't refactored, and it's exempt from the no-arbitrary-values and motion-token rules.
- **Styling adaptations are allowed** (owner, 2026-12-12: "follow shadcn more"). When a vendored component's styling clashes with shadcn or the design system, edit its styling to match: shadows, clipping that hides a shadcn component's ring, hard-coded colors, focus styles. Mark each change with a `Coordify:` comment and list it in the file header, so the file can be compared with React Bits when it's updated. Behavior and animation logic stay as React Bits wrote them.
- Components are copied by hand, not with `shadcn add`: the registry lists `motion@^12`, and the project is on `motion` 15. Each one is type-checked against `motion` 15 when it's added. If one doesn't work, choose another component instead of rewriting its logic.
- `Stack` has five styling changes, listed in its header: no shadow, no clipping (so each sheet can be a shadcn `Card`), a `bg-background` back-sheet shade instead of black, `radius` accepting a CSS length (`var(--radius-xl)`), and the global focus outline instead of its own. A sixth change is an opt-in behavior: `exit="tuck"` moves the front sheet straight behind the pile instead of flinging it out, so it never crosses the card copy (owner, 2026-12-12). The default stays `"fling"`.
- `LatticeLoader` has three: `fontSize` accepting a CSS length (`var(--text-caption)`), status tokens (`--success`, `--destructive`) instead of hex defaults, and `text-muted-foreground` for its timer instead of 60% opacity. `BlurText` is unchanged.
- `RotatingText` has one: its highlight color defaults to `--primary` instead of a hex purple. `DecryptedText` is unchanged.
- `DotGrid` has one: colors accept any CSS color (resolved through a 1×1 2D canvas and cached), not only hex, so the caller can pass theme tokens resolved from computed styles.
- `RotatingText` calls `Math.random()` while rendering, which Next.js rejects during prerender ("Blocking Route"). Its caller mounts it only on the client, after the card is first seen, and shows the plain label until then. Check any new vendored component for render-time randomness the same way.
- Shared by the illustrations: `ai-avatar.tsx` (`AiAvatar`), and the `.marketing-appear` fade-in class in `(marketing)/styles.css`.

**Configuration in the callers**
- Files live in `(marketing)/_components/features-section/`: `features-section.tsx` (the section with `id="features"`, heading and grid), `feature-card.tsx` (the card: a `FadeUp` `li` around a shadcn `Card`) and one file per illustration, such as `chat-illustration.tsx`.
- Copy lives in `FEATURES_SECTION_CONTENT` (A23). Sizes and colors are tokens on `.features-*` classes in `(marketing)/styles.css` (ADR-0024). Colors come from theme tokens (`--muted-foreground`, `--primary`, `--border`, `--foreground`). Where a component needs a color string its canvas can parse, the caller reads the computed color, as `HeroSilk` does (ADR-0028).

**Layout**
- From `lg`: three columns, two rows. Row 1 is Requirements chat (2 columns) + AI for engineers. Row 2 is Versions + Live canvas (2 columns).
- From `md`: a 2×2 grid of equal cards. Phones: one column.
- The section enters with `FadeUp inView`, and the cards follow in stagger steps.

**Card shell**
- The stock shadcn `Card` (`shared/ui/card.tsx`, added with the CLI and unedited), with `h-full` so cards in a row match. The compatibility layer colors its ring `--border`, and it has no shadow.
- The illustration sits in `CardContent` on top, straight on the card with no frame of its own (owner, 2026-12-12): `.features-illustration` only sets the height and clips the art. Below it, `CardHeader` holds `CardTitle` (`text-lg`, wrapping an `h3`, because `CardTitle` is a `div`) and `CardDescription` (`text-base`, because landing body copy is 16px, D31).
- Illustrations follow the D22 colors: `currentColor` with `muted-foreground` by default, at most one `primary` accent, and no gradients, shadows or glows.

**Accessibility**
- The illustration area is `aria-hidden`. The card's title and description carry the meaning.
- Nothing inside an illustration may take keyboard focus. If a vendored component renders focusable elements (for example, `Stack`'s clickable cards), its wrapper gets `inert`, which also turns off its pointer interaction.
- Pointer effects (the `DotGrid` ripple) are extras for mouse users. Nothing depends on them. The `Stack` deck is `inert`, so it can't be dragged.

## Reasoning
It follows the precedent of ADR-0027 and ADR-0028: vendor the component and configure it from the caller. Unlike those two, styling may be adapted, because the owner wants shadcn to lead the look. Every component here uses only `motion`, which is already installed, or nothing at all, so the dependency list doesn't change. The shadcn `Card` follows the shadcn-first rule and is already flat through the compatibility layer (D11). The illustrations show the product's real flow (chat, AI, versions, canvas), which serves the portfolio goal (R2, R7).

## Trade-offs and consequences
- **D12 exception (the third, after the shiny text and Silk):** `RotatingText`, `DecryptedText`, `LatticeLoader` and the `Stack` autoplay cycle continuously, `BlurText` animates `filter: blur` as each word resolves, and `DotGrid` reacts to the pointer. This is allowed only inside these landing cards. Don't reuse them in the app.
- **Reduced motion:** each component handles `prefers-reduced-motion` itself. When each one is added, check that it rests on a readable frame. `MotionProvider` only removes transforms from Motion animations, so it doesn't stop loops by itself. Where a component keeps looping under reduced motion (for example, the `Stack` autoplay), the caller turns the loop off with `useMediaQuery("(prefers-reduced-motion: reduce)")` from `shared/hooks/use-media-query.ts`.
- **Off-screen:** loops run only while their card is on screen. Where a component doesn't pause itself, the caller gates it with `useInView` from `shared/hooks/use-in-view.ts`, a plain IntersectionObserver that doesn't import Motion (ADR-0026). An illustration may also mount its component the first time it's seen, so its intro plays as the card appears (the Versions deck does this).
- **Client JavaScript:** six vendored files (roughly 250 to 700 lines each) are added to the landing page. They're all below the fold. If bundle size or LCP becomes a problem, load the illustrations lazily (`next/dynamic`).
- **Version drift:** the registry targets `motion` 12. A future React Bits update may need a newer `motion`, which would be checked before re-vendoring.
- The illustrations are stylized mock-ups, not screenshots. They must not show features Coordify doesn't have.

## Amendment (2026-12-12): owner review of the illustrations
- **AI card redesigned.** `RotatingText` and `DecryptedText` are no longer used. The panel now shows a mode row (Draft · Suggest · Review · Explain) with a neutral pill that slides to the active mode (a Motion `layoutId` animation). For each mode, the AI thinks (`LatticeLoader`) and then its answer resolves word by word (`BlurText`). This is the same AI voice as the chat card, shared through `(marketing)/constants/marketing-ai-voice-constants.ts` (moved out of `features-section/` when the How it works section started using it, ADR-0034). The diagram nodes are labeled (Bookings, Queue, Reminders, Payments), and the diagram changes when the answer arrives.
- **Canvas background.** `DotGrid` is replaced by a static CSS dot grid (`.marketing-canvas-dots`). Its pointer physics fought the presence cursors. The canvas nodes are as wide as their labels, sit on a slimmer block padding and are placed by their center, so edges run center to center.
- **No inner frames.** The chat window and the AI panel are shadcn Cards without ring, surface or padding (`.marketing-frameless`), so their content sits straight on the feature card.
- **Versions deck.** Only the front sheet shows its content. The older sheets peek out as bare card edges (`.features-version-sheet`, keyed off Stack's `data-top`).
- `rotating-text.tsx`, `decrypted-text.tsx` and `dot-grid.tsx` were deleted (owner, 2026-12-12).
- **Fifth card: Upload** ("Add files for context", R26). A borderless panel with a dashed drop zone and the attached-files list. A file chip drops into the zone, which turns primary; the file joins the list and uploads (shadcn `Progress`, added with the CLI); then it's marked "Added". Two files play in turn, in about 8s. The header badge counts the files attached. It runs only on screen, and under reduced motion it shows both files added.
- **Layout with five cards.** From lg, row 1 is chat, upload and AI (all narrow), and row 2 is versions plus canvas (wide). From md there are two columns, and the canvas spans both. The canvas dot grid fades out on all four sides.
- **Shared building blocks.** The chat, upload and AI panels share `.marketing-frameless` (and their content `.marketing-panel-content*`, ADR-0032). The scripted illustrations (canvas, upload) run on `useBeatScript` (`(marketing)/hooks/use-beat-script.ts`). Both AI cards think for the same time (`MARKETING_AI_THINKING_MS`, 1.2s), and the AI's words use the same size in both (`text-caption`).
