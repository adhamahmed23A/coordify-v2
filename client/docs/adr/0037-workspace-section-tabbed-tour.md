# ADR-0037: Landing Workspace section, a tabbed tour of tasks, chat and stats

- **Status:** Accepted. Replaces the planned `#collaboration` section (ADR-0029)
- **Date:** 2026-12-14
- **Decision ids:** A36

## Context
The navbar linked to a `#collaboration` section that was never built. ADR-0029 had set aside chat, notifications and presence for it. But live co-editing and presence already appear in the Features canvas card and the How it works design step, so a section about them would repeat both. Meanwhile, nothing on the landing page shows the features added on 2026-12-14 (ADR-0036): project tasks (R27), chat with channels, threads and direct messages (R28, extending R17), and statistics (R29). The owner chose to fill the slot with those features, and named the section "Workspace".

## Problem
How does one section show three features that live on different screens, without becoming a second bento grid or a second timeline?

## Alternatives considered
| Topic | Options | Chosen |
|---|---|---|
| Content | Collaboration (presence, co-editing; repeats Features and How it works); **the work around the diagram: tasks, chat, stats**; the two audiences (overlaps How it works); FAQ + call to action | Tasks, chat, stats (owner) |
| Form | A bento of three cards; **tabs that tour one app window** | Tabs: one large, realistic window reads as the product, and it differs from both sections above |
| Switching | Manual only; **auto-advance with a visible progress line**, pausable | Auto-advance, so the tour plays without interaction; a pause button satisfies WCAG 2.2.2 (owner) |
| Third tab's name | **Insights**; Overview (matches the app's sidebar) | Insights (owner). The screen is the project Overview (S8), where per-project stats live |
| Stat numbers | **Magic UI `NumberTicker`**; plain numbers | `NumberTicker`: Motion only, no new package |

## Decision
**Placement**
- `id="workspace"`, after How it works. The navbar link "Collaboration → `#collaboration`" becomes **"Workspace → `#workspace`"** in `desktop-nav.tsx` and `mobile-nav.tsx`.
- Heading: "Everything your team needs around the diagram". The copy lives in `WORKSPACE_SECTION_CONTENT` (A23).

**Layout**
- As wide as the Features grid (`max-w-300`). From `lg`, two columns: the tab list (1/3), where each tab shows an icon, a title and a description, with the pause button below it; and the window (2/3). Below `lg`, the tabs form a row with titles only and the pause button at its end, and the open tab's description sits above the window.
- The window is a fixed-height token (`.workspace-screen`: 24rem, 26rem from md, 28rem from lg), so switching tabs never moves the page.

**The tour** (`workspace-tabs.tsx`)
- Real shadcn `Tabs` (Base UI), the line variant. Arrow keys move between tabs (vertical from `lg`, horizontal below), and Enter or Space opens one.
- **Playing:** the open tab's progress line (`.workspace-progress`: a `--border` track filled with `--primary` by a scale) fills over `--workspace-dwell` (9s). When it ends (`onAnimationEnd`), the next tab opens, and after the last tab the tour returns to the first.
- **Held**, with the line frozen where it is: while the section is off screen, while a mouse is over the tab list, and while focus is in it. Not while the mouse is over the window: a pointer resting there would freeze the tour (owner).
- **Paused / played:** a ghost icon button (⏸ "Pause the tour" / ▶ "Play the tour"). Play resumes from where the line stopped.
- **Stopped:** picking a tab (Base UI change reason `"none"`) ends the tour, and the open tab's line shows full as its marker. Play starts it again from the open tab.
- **Reduced motion:** no tour and no pause button. Each screen shows its finished frame.

**The window** (`workspace-window.tsx`)
- The `ScreenCard` surface of How it works (moved to `(marketing)/_components/screen-card.tsx`, since two sections now use it), laid out like the app shell (app-layout § 1–3): a top bar with the project name, the team as an `AvatarGroup` of presence-ringed avatars, and the 🔔 with its unread count; a project sidebar (Overview · Tasks · Chat) with the open item highlighted, shown from wide windows (`@2xl`), as the app's sidebar folds into a Sheet on small screens.
- Only the open panel is mounted (Base UI's default), so each screen plays from its start each time its tab opens. The screen area fades in (`.marketing-appear`).
- Each screen plays its script once with `useBeatScript(…, { once: true })` (a new option: rest on the last beat instead of looping) and holds the last frame until the tab changes. Every script fits inside the 9s dwell.

| Tab | Screen | Beats |
|---|---|---|
| Tasks (`tasks-scene.tsx`) | Project Tasks, List view (S14): rows with a checkbox, title, ✨ when AI-suggested, link chip, status `Badge`, due date and assignee | A ✨ suggestion "Handle double bookings, suggested from a review comment" appears with Accept / Dismiss → your presence cursor glides to Accept and presses it → the task joins the list, assigned to Leo, with the live-change highlight → Maya ticks "Add SMS reminders": the checkbox fills, the title is struck through, the badge turns Done (~7.5s) |
| Chat (`chat-scene.tsx`) | Project Chat (S15): channels (#general open, #backend) and a direct message, the conversation, the `InputGroup` composer | Nora asks "Can guests book for groups of 20+?" → "Leo is typing…" → a thread under her message: "1 reply", then "2 replies" → Maya answers with an @mention and a link preview card for the Bookings API node → #backend's unread count, the sidebar's Chat count and the bell each go up by one (~6.6s) |
| Insights (`insights-scene.tsx`) | Project Overview (S8): stat tiles, a 7-day activity chart (from wide windows), the members with role `Badge`, online dot and open tasks | The tiles count up (`NumberTicker`) → the bars grow from the baseline, staggered (a scale) → the members are listed → Leo comes online (~4.6s) |

- Scenes use the landing team (You, Nora, Maya, Leo) and the Table booking app, as every illustration does. The numbers and names are illustrative: how statistics are calculated is left to the backend (R29).

**Shared classes renamed:** `.how-press` → `.marketing-press` and `.how-reveal` → `.marketing-reveal`, now that the Workspace section uses them too (ADR-0032).

**Vendored:** `NumberTicker` from Magic UI (`shared/components/animations/number-ticker.tsx`, Motion only). Two `Coordify:` changes: `cn` from the project path, and no built-in colors or tracking. It is listed in ADR-0030. It mounts at its beat, so it counts from 0 as the tab opens. Under reduced motion the caller shows the plain number.

**Accessibility**
- The tab gives its title as its name. The description inside it is `aria-hidden`, and the open panel holds the same description (visible below `lg`, `sr-only` from `lg`), so it's read once, with the panel.
- The window is `aria-hidden`, and the `ScreenCard` inside is `inert`, so nothing in it takes focus or clicks. Automatic tab changes are not announced.
- WCAG 2.2.2 (Pause, Stop, Hide): the tour can be paused with the button, stops on any pick, holds on hover over and focus in the tab list, and doesn't run under reduced motion.

## Reasoning
It shows the three features nothing else on the page covers, in the shape the app really has (R2, R7). A single window toured by tabs is a different visual rhythm from the bento above it and the timeline above that. The real `Tabs` keep the section usable without the tour, and the progress line makes the auto-advance visible and predictable. Everything is built from stock shadcn parts and existing landing helpers, plus one Motion-only component.

## Trade-offs and consequences
- **Design-system exception (the seventh, landing only):** the tour moves on by itself. It's transform-only and decorative, it pauses off screen, and it offers pause and stop. Don't reuse the auto-advance in the app.
- With How it works no longer the last section, `.how-timeline`'s extra 25vh under the last step (ADR-0035) was removed: the Workspace section now gives that scene room to finish.
- Only the open tab's screen is in the DOM, so search engines and find-in-page see the three descriptions but only one screen. The screens are decorative, so nothing is lost.
- Client JavaScript: three more scripted scenes and `NumberTicker` on the landing, all below the fold.
