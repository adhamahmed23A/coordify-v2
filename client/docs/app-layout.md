# App Layout Spec

> **Accepted** 2026-12-14 ([ADR-0036](adr/0036-app-shell-and-workspace-pages.md)). The routes here are also in [architecture.md § 4](architecture.md#4-routing-architecture-a13-adr-0012).

This spec covers the **design and frontend** of the signed-in app: the shell (sidebar and top bar) and every screen inside it.
For each screen it says what it shows, how it's laid out, who sees it, and its states. Backend decisions (data, calculations, permissions enforcement, notification rules, real-time events) are out of scope; § 10 lists what is left to the backend.

Visual tokens come from [design-system.md](design-system.md), code placement from [folder-structure.md](folder-structure.md). Requirements cited: R4, R6, R12–R17, R20–R24, R26, and **R27** (tasks), **R28** (chat channels and DMs), **R29** (statistics) in [product-context.md](product-context.md).

**Contents**
1. The shell
2. Sidebar
3. Top bar
4. Screen index
5. Global screens (S1–S7)
6. Project screens (S8–S17)
7. Canvas screens (S18–S19)
8. Responsive
9. Routes
10. Left to the backend
11. Design decisions

---

## 1. The shell

```
┌────────────┬─────────────────────────────────────────────────────────────┐
│            │ Top bar (48px): breadcrumb · search · presence · actions · 🔔 │
│  Sidebar   ├─────────────────────────────────────────────────────────────┤
│  240px     │                                                             │
│  (48px     │                       Screen content                        │
│ collapsed) │                                                             │
└────────────┴─────────────────────────────────────────────────────────────┘
```

| Part | Job | Changes with the screen? |
|---|---|---|
| **Sidebar** | Getting around: global screens, then your projects and their screens | No (only the active item, the expanded project and badges) |
| **Top bar** | Acting on the current screen: where you are, who's here, what you can do | Yes (§ 3.3) |

- Sizes use the existing tokens: sidebar 240px / 48px (D13), top bar 48px.
- **Canvas screens** (S18, S19) have **no sidebar**. They stay full-bleed (ADR-0020) with the canvas top bar (§ 3.4).

**Making screens easy to tell apart.** Every screen in the shell follows the same frame, so the *content* is what differs:
- The **sidebar item** for the current screen is highlighted (`aria-current="page"`), and inside a project the **project row** stays expanded.
- The **breadcrumb** always names the screen: `Project / Screen / Item`.
- Each screen starts with a **screen header**: icon + `h1` title + one line of context + the screen's primary action on the right. The icon is the same one the sidebar uses for that screen.
- Every screen has its own **empty state** and **skeleton** (D16) that match its layout.

```
┌──────────────────────────────────────────────────────────────────┐
│ ☑  Tasks                                              [+ Task]   │  ← screen header
│    6 open · 1 overdue                                            │
├──────────────────────────────────────────────────────────────────┤
│ screen content                                                   │
```

---

## 2. Sidebar

```
┌─────────────────────────────┐
│ ◆ Coordify             [«]  │  logo + collapse toggle
├─────────────────────────────┤
│ ⌂  Home                     │
│ 🔔 Inbox                    │
│ ☑  My tasks            4    │
│ ✓  My reviews          2    │
│ 📊 Insights                 │
├─────────────────────────────┤
│ PROJECTS              [+]   │
│ ▾ ● Payments Platform       │  active project, expanded
│     Overview                │
│     1 Requirements    ✓     │  ┐
│     2 Diagrams        ✎     │  │ the generation pipeline,
│     3 Reviews         •1    │  │ in order, with step status
│     4 Versions              │  ┘
│     Tasks             6     │
│     Chat              •5    │
│     Files                   │
│     Settings                │
│ ▸ ● Booking App             │
│ ▸ ● Internal CRM            │
│   All projects →            │
└─────────────────────────────┘
```

### 2.1 Global section

| Item | Screen | Badge |
|---|---|---|
| Home | S1 | — |
| Inbox | S5 | none (the count is on the top bar bell, so it isn't shown twice) |
| My tasks | S2 | my open tasks |
| My reviews | S3 | reviews waiting on me |
| Insights | S4 | — |

### 2.2 Projects section

- **Pinned projects first, then recent ones**, up to 5, then **All projects →** (S6).
- Each row: project color dot + name. Hover shows "⋯": pin/unpin, settings (Owner/Admin), leave project.
- **Only the active project is expanded.** The user can still expand or collapse rows by hand.
- **[+]** opens the new project dialog: name → invite members (skippable) → lands on **Requirements chat** (S10).

### 2.3 Project sub-menu

Ordered by the work: requirements → diagrams → review → versions (J2–J4). The four pipeline steps are numbered.

| Item | Screen | Status / badge |
|---|---|---|
| Overview | S8 | — |
| 1 Requirements | S10 | ✓ when the chat has content |
| 2 Diagrams | S11 | ✎ when a draft changed since the last version |
| 3 Reviews | S12 | versions in review |
| 4 Versions | S13 | — |
| Tasks | S14 | my open tasks here |
| Chat | S15 | unread (channels + DMs) |
| Files | S16 | — |
| Settings | S17 | — |

### 2.4 What each role sees (R6, R15, R16)

The role is the user's role **in that project**, so two projects can show different sub-menus.

| Item | Owner/Admin | Engineer | Requirements |
|---|---|---|---|
| Overview | ✓ | ✓ | ✓ |
| Requirements | ✓ | ✓ (read only) | ✓ |
| Diagrams | ✓ | ✓ | — |
| Reviews | ✓ | ✓ | ✓ |
| Versions | ✓ | ✓ | ✓ |
| Tasks | ✓ | ✓ | ✓ |
| Chat | ✓ | ✓ | ✓ |
| Files | ✓ | ✓ | ✓ |
| Settings | ✓ | — | — |

If the role changes while the user is online, the sub-menu updates in place.

### 2.5 States

| State | Behavior |
|---|---|
| Expanded (≥1024px default) | 240px, icons + labels + badges |
| Collapsed | 48px, icons with tooltips. Project rows show their dot; hovering opens a flyout with that project's sub-menu. Badges become dots |
| Tablet (768–1023px) | Starts collapsed |
| Phone (<768px) | Hidden. ☰ in the top bar opens it as a left `Sheet`, full labels, 44px tap targets. Tapping a link closes it |

The collapsed choice is remembered per browser.

### 2.6 Keyboard and accessibility

- `<nav aria-label="Main">`; the current screen has `aria-current="page"`.
- Project rows are disclosure buttons (`aria-expanded`). Badges have readable text, e.g. "Chat, 5 unread".
- `[` toggles collapse. ⌘K / Ctrl+K opens the command menu from anywhere.

---

## 3. Top bar

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ ☰ Payments Platform / Diagrams / Checkout flow ▾  [🔍 Search ⌘K]  (●)(●)(●)+2  [Share] [+ New ▾] 🔔3 (me) │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Always present

| Element | Position | Behavior |
|---|---|---|
| ☰ Sidebar toggle | left | Collapses the sidebar on desktop; opens the sheet on phones |
| Breadcrumb | left | `Project / Screen / Item`. The last part is a menu: rename, duplicate, delete (when allowed). Outside a project: the screen title only |
| Search / ⌘K | center-left | Opens the command menu (§ 3.2). A field from `lg`, an icon below |
| Presence avatars | right | Who's in **this project** now, in presence colors (D18). Up to 3, then "+N". Click: profile card with **Message** (and **Follow** on the canvas). Hidden outside a project |
| **Share** | right | Invite dialog: email, role (Admin / Requirements / Engineer), pending invites, copy link. Always invites to the **project** (R14). Owner/Admin only; others see "Copy link" |
| **+ New ▾** | right | New project · New diagram (Engineer+) · New task · Upload file · Ask AI. Items follow the role |
| 🔔 Notifications | right | Unread count. `Popover` with the latest 10, "Mark all read", **View all** → S5 |
| Avatar menu | right | Account settings · Theme · Keyboard shortcuts · Sign out |

### 3.2 Command menu (⌘K)

shadcn `Command` in a dialog. Groups: Screens, Projects, Diagrams, Tasks, Members, Actions ("Create task", "Invite member", "Toggle theme"). Only shows what the user's role allows.

### 3.3 Screen-specific actions

Between the presence avatars and **Share**:

| Screen | Extra actions |
|---|---|
| S1 Home, S4 Insights, S8 Overview | Date range (7d / 30d / 90d / all) |
| S6 Projects list | Search, sort, grid/list toggle |
| S10 Requirements chat | ✨ **Generate diagram** (Engineer, Owner/Admin): starts the AI draft (R22) and opens the canvas |
| S14 Tasks | List / Board toggle |
| S15 Chat | Search in chat, pinned messages |

### 3.4 Canvas top bar (S18, S19, desktop only)

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ ← Payments Platform / Checkout flow ▾  Draft · v3 in review   ↶ ↷   (●)(●)  ✨ AI ▾  💬  [Share] [Submit for review] │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Screen index

| Id | Screen | Route | Who | Primary action |
|---|---|---|---|---|
| S1 | Home | `/home` | Everyone | — |
| S2 | My tasks | `/my-tasks` | Everyone | — |
| S3 | My reviews | `/my-reviews` | Everyone | Open review |
| S4 | Insights | `/insights` | Everyone | — |
| S5 | Inbox | `/notifications` | Everyone | Mark all read |
| S6 | Projects list | `/projects` | Everyone | New project |
| S7 | Account settings | `/settings` | Everyone | Save |
| S8 | Project overview | `/projects/:id` | Project members | Invite (Owner/Admin) |
| S9 | Member panel | `/projects/:id?member=:userId` | Project members | Message |
| S10 | Requirements chat | `/projects/:id/requirements` | Members (Engineers read only) | Send / Generate diagram |
| S11 | Diagrams list | `/projects/:id/diagrams` | Engineer, Owner/Admin | New diagram |
| S12 | Reviews list | `/projects/:id/reviews` | Project members | Open review |
| S13 | Versions | `/projects/:id/versions` | Project members | Compare |
| S14 | Tasks | `/projects/:id/tasks` | Project members | New task |
| S15 | Chat | `/projects/:id/chat` | Project members | Send |
| S16 | Files | `/projects/:id/files` | Project members | Upload |
| S17 | Project settings | `/projects/:id/settings` | Owner/Admin | Save |
| S18 | Diagram editor | `/projects/:id/diagrams/:diagramId` | Engineer, Owner/Admin | Submit for review |
| S19 | Review view | `/projects/:id/reviews/:versionId` | Project members | Approve (Owner/Admin) / Comment |

---

## 5. Global screens

### S1 · Home `/home`
The first screen after sign-in: what needs me today, across all my projects.

```
┌──────────────────────────────────────────────────────────────────┐
│ ⌂ Good morning, Sara                                             │
│ ✨ Since your last visit: v3 submitted in Payments, 4 comments … │
├────────────┬────────────┬────────────┬───────────────────────────┤
│ Projects 3 │ Open tasks │ Reviews    │ Comments this week        │
│            │ 7 · 1 late │ waiting 2  │ 18                        │
├────────────┴────────────┴──────┬─────┴───────────────────────────┤
│ Next up (my tasks)             │ Waiting for my review           │
│ ☐ Add retry queue  Payments Fri│ v3 Checkout flow · Payments     │
│ ☐ Clarify rules ⚠  Booking     │ v1 Booking flow · Booking       │
├────────────────────────────────┴─────────────────────────────────┤
│ Recent projects  [card] [card] [card]                            │
├──────────────────────────────────────────────────────────────────┤
│ My activity chart                                                │
└──────────────────────────────────────────────────────────────────┘
```

| Block | Content |
|---|---|
| Greeting + ✨ AI summary | What changed since the last visit, across projects |
| Stat tiles | Projects · Open tasks (overdue in `destructive`) · Reviews waiting · Comments this week |
| Next up | My next 5 tasks, overdue first. Row → the task in its project |
| Waiting for my review | Versions I must comment on or approve → S19 |
| Recent projects | Cards: name, pipeline step, members online, last activity |
| Activity chart | My edits, comments and messages over the range |

**Empty:** a new user with no projects sees one card: "Create your first project" + **New project**, and "or ask a teammate to invite you".

### S2 · My tasks `/my-tasks`
All tasks assigned to me, across projects (R27).

```
┌──────────────────────────────────────────────────────────────────┐
│ ☑ My tasks                     [Group: Project ▾] [Status ▾]     │
│ Overdue 1 · Due this week 3 · Open 7 · Done this month 12        │
├──────────────────────────────────────────────────────────────────┤
│ ▾ ● Payments Platform (4)                      Open project →    │
│   ☐ Add retry queue to Payment service    Due Fri   🔗 Node      │
│   ☐ Fix comments from v3 review   ✨      Due Mon   🔗 v3        │
│ ▾ ● Booking App (2)                                              │
│   ☐ Clarify cancellation rules   ⚠ Overdue                       │
└──────────────────────────────────────────────────────────────────┘
```

- Grouped by project (with its color dot) by default; can group by due date or status.
- Each row: checkbox, title, ✨ if AI-suggested, due date, 🔗 link chip. Clicking a row opens the task sheet (same as S14).
- **Empty:** "Nothing assigned to you" with a short illustration.

### S3 · My reviews `/my-reviews`
Versions waiting on me.

```
┌──────────────────────────────────────────────────────────────────┐
│ ✓ My reviews                                                     │
│ 2 waiting                                                        │
├──────────────────────────────────────────────────────────────────┤
│ Project      Diagram         Version  Submitted by  Waiting  Need│
│ ● Payments   Checkout flow   v3       Omar          2 days  Approve│
│ ● Booking    Booking flow    v1       Leo           5 h     Comment│
└──────────────────────────────────────────────────────────────────┘
```

- `Table`. "Need" is a `Badge`: **Approve** (Owner/Admin) or **Comment** (Requirements). Row → S19 (desktop only; on smaller screens it shows the "use a desktop" notice).
- **Empty:** "You're all caught up."

### S4 · Insights `/insights`
My statistics across all projects (R29).

```
┌──────────────────────────────────────────────────────────────────┐
│ 📊 Insights                                          [30d ▾]     │
├───────────┬───────────┬───────────┬──────────────────────────────┤
│ Edits     │ Comments  │ Tasks done│ Reviews done                 │
├───────────┴───────────┴───────────┴──────────────────────────────┤
│ Activity over time (line)                                        │
├──────────────────────────────────┬───────────────────────────────┤
│ Contribution heatmap             │ By project (bar)              │
├──────────────────────────────────┼───────────────────────────────┤
│ AI usage: drafts · suggestions   │ Review turnaround             │
│ accepted / rejected              │                               │
└──────────────────────────────────┴───────────────────────────────┘
```

**Empty:** charts show their axes with "No activity in this range yet".

### S5 · Inbox `/notifications`
All notifications.

```
┌──────────────────────────────────────────────────────────────────┐
│ 🔔 Inbox                                       [Mark all read]   │
│ [All] [Mentions] [Reviews] [Tasks] [Invites]    [Project ▾]      │
├──────────────────────────────────────────────────────────────────┤
│ ● (avatar) Omar mentioned you in #general · Payments    10m      │
│ ● (avatar) v3 submitted for review · Payments            2h      │
│   (avatar) Task assigned: Clarify rules · Booking        1d      │
└──────────────────────────────────────────────────────────────────┘
```

- Filters are `Tabs` (line style). Unread rows have a `primary` dot and medium weight. Row → the thing it's about.
- **Empty:** "No notifications" per tab.

### S6 · Projects list `/projects`
Every project I belong to.

```
┌──────────────────────────────────────────────────────────────────┐
│ ◇ Projects                                      [+ New project]  │
│ [Search…]                        [Sort: Recent ▾]  [▦ | ☰]       │
├──────────────────────┬──────────────────────┬────────────────────┤
│ ● Payments Platform ★│ ● Booking App        │ ● Internal CRM     │
│ Owner                │ Engineer             │ Requirements       │
│ Step: Review •2      │ Step: Diagrams       │ Step: Requirements │
│ (●)(●)(●) +5         │ (●)(●)               │ (●)                │
│ Active 10m ago       │ Active 2d ago        │ Active 1w ago      │
└──────────────────────┴──────────────────────┴────────────────────┘
```

- Grid of `Card`s or a `Table` (toggle). ★ pins the project to the sidebar. The role is a `Badge`.
- **Empty:** same as S1's empty card.

### S7 · Account settings `/settings`
`Tabs`: **Profile** (name, avatar, email) · **Appearance** (theme) · **Notifications** (in-app / email switches per type) · **Security** (sign-ins, sign out everywhere).

---

## 6. Project screens

### S8 · Project overview `/projects/:id`
The project's state and its people (R29).

```
┌──────────────────────────────────────────────────────────────────┐
│ ● Payments Platform                       Status: In review ●    │
│ Created 12 Nov · Owner: Sara · 8 members             [+ Invite]  │
├──────────────────────────────────────────────────────────────────┤
│ ✨ AI summary: what changed since your last visit                 │
├───────────┬───────────┬───────────┬───────────┬──────────────────┤
│ Diagrams  │ Versions  │ Open      │ Pending   │ Avg review       │
│ 5         │ 12        │ comments  │ reviews   │ turnaround       │
│           │ 9 approved│ 14        │ 2         │ 1.8 days         │
├───────────┴───────────┴───────────┴───────────┴──────────────────┤
│ Pipeline: Requirements ✓ ─ Diagrams ✎ ─ Review •2 ─ Approved v2  │
├──────────────────────────────────┬───────────────────────────────┤
│ Activity chart                   │ Tasks: 6 open · 1 overdue     │
│                                  │ next 3 due                    │
├──────────────────────────────────┼───────────────────────────────┤
│ Members (8)                      │ Recent activity               │
│ name · role · online · open tasks│ who did what (incl. AI)       │
│ · edits · comments · last active │                               │
│ Pending invites (2)              │                               │
└──────────────────────────────────┴───────────────────────────────┘
```

| Block | Content |
|---|---|
| Header | Project dot + name, status `Badge`, created date, owner, member count, **Invite** (Owner/Admin) |
| ✨ AI summary | Changes since my last visit |
| Stat tiles | Diagrams · Versions (approved) · Open comments · Pending reviews · Avg review turnaround |
| Pipeline | The four steps as a horizontal stepper with status; each step links to its screen |
| Activity chart | Edits, comments and messages over the range |
| Tasks card | Open / overdue and the next 3 due → S14 |
| Members | `Table`: avatar with presence ring, name, role `Badge`, online dot, open tasks, edits, comments, last active. Row → S9 |
| Pending invites | Owner/Admin only: email, role, sent date, resend / revoke |
| Recent activity | Feed of the last 10 events, AI actions marked ✨ |

**Empty (new project):** the pipeline shows step 1 active with a call to action: "Describe the project in Requirements chat" → S10.

### S9 · Member panel `?member=:userId` on S8
A right `Sheet` over the Overview, linkable through the URL.

```
┌──────────────────────────────────────────────┐
│ (avatar) Omar · Engineer · ● Online      [×] │
│ Joined 14 Nov · Last active now              │
├──────────────────────────────────────────────┤
│ Edits 130 · Comments 9 · Versions 4          │
│ Tasks: 3 open · 1 overdue · 11 done          │
│ ▁▂▅▃▇▆▂▁▃▅  activity (30d)                   │
├──────────────────────────────────────────────┤
│ Tasks in this project                        │
│ ☐ Add retry queue…        Due Fri            │
│ ◐ Split Auth service      Due Wed            │
├──────────────────────────────────────────────┤
│ Recent activity                              │
├──────────────────────────────────────────────┤
│ [Message] [Assign task] [Change role]* [Remove]* │
│ * Owner/Admin only                           │
└──────────────────────────────────────────────┘
```

**Message** opens the DM in S15. **Change role** and **Remove** open S17's members tab.

### S10 · Requirements chat `/projects/:id/requirements`
The conversation with the AI that **is** the requirements (R12, R24, R26).

```
┌──────────────────────────────────────────────────────────────────┐
│ 💬✨ Requirements                         [✨ Generate diagram]   │
│ The conversation below is the project's requirements             │
├──────────────────────────────────────────────────────────────────┤
│ (Lina) We need customers to pay by card and wallet…              │
│        📎 payments-brief.pdf                                     │
│ (✨ AI) Got it. Who issues refunds, and can they be partial?     │
│ (Lina) Support agents, and yes, partial refunds…                 │
│ ┌ ✨ Suggested task: "Clarify refund limits"  [Accept] [Dismiss]┐│
├──────────────────────────────────────────────────────────────────┤
│ [ Describe what you need…                       📎   Send ]      │
└──────────────────────────────────────────────────────────────────┘
```

- Requirements users and Owner/Admin write. Engineers see the transcript read-only, with no composer and a note: "Read only: Requirements members write here".
- Streaming AI replies with **Stop** and **Retry** (D16). Files show as chips in the message.
- Styled **differently from S15 Chat**: the AI avatar, the ✨ icon in the header, and a full-width single conversation without a channel list.
- **Empty:** a prompt card: "Tell the AI about your project: who uses it, what it does, what it must connect to" with 3 starter suggestions.

### S11 · Diagrams list `/projects/:id/diagrams`

```
┌──────────────────────────────────────────────────────────────────┐
│ ◈ Diagrams                                      [+ New diagram]  │
├──────────────────────────────────────────────────────────────────┤
│ [thumbnail] Checkout flow    Draft changed · v3 in review  (●)(●)│
│             Edited by Omar 10m ago                               │
│ [thumbnail] Auth service     v2 approved                         │
└──────────────────────────────────────────────────────────────────┘
```

- Cards with a thumbnail, name, draft and version `Badge`s, live editors' avatars. Card → S18 (desktop only).
- **Empty:** "No diagrams yet" + **New diagram** + **✨ Generate from requirements**.

### S12 · Reviews list `/projects/:id/reviews`

```
┌──────────────────────────────────────────────────────────────────┐
│ ✓ Reviews                    [In review] [Approved] [Changes]    │
├──────────────────────────────────────────────────────────────────┤
│ v3  Checkout flow   Omar   2 days ago   💬 14   ● In review      │
│ v2  Auth service    Leo    1 week ago   💬 6    ✓ Approved       │
└──────────────────────────────────────────────────────────────────┘
```

- `Table` with status `Badge`s (in review = `info`, approved = `success`, changes requested = `warning`). Row → S19.
- **Empty:** "No versions submitted yet."

### S13 · Versions `/projects/:id/versions`

```
┌──────────────────────────────────────────────────────────────────┐
│ ⧉ Versions                 [Diagram: Checkout flow ▾] [Compare]  │
├──────────────────────────────────────────────────────────────────┤
│ ● v3  14 Dec · Omar · In review                                  │
│ │    ✨ Added retry queue, split Payment service                  │
│ ● v2  10 Dec · Omar · Changes requested                          │
│ │    ✨ Added wallet provider                                     │
│ ● v1  02 Dec · Leo · Approved                                    │
└──────────────────────────────────────────────────────────────────┘
```

- A vertical timeline per diagram. Each version shows ✨ AI change notes. **Compare** picks two versions and opens them side by side (desktop only).

### S14 · Tasks `/projects/:id/tasks` (R27)

```
┌──────────────────────────────────────────────────────────────────┐
│ ☑ Tasks                                               [+ Task]   │
│ 6 open · 1 overdue          [List | Board] [Assignee ▾] [Status ▾]│
├──────────────────────────────────────────────────────────────────┤
│ TO DO (3)                                                        │
│ ☐ Add retry queue to Payment service   (Omar) Due Fri  🔗 Node  │
│ ☐ Clarify refund rules                 (Lina) Due Mon  🔗 Chat  │
│ ┌ ✨ Fix comments from v3 review  (Omar)  🔗 v3 [Accept][Dismiss]┐│
│ IN PROGRESS (1)                                                  │
│ ◐ Split Auth into its own service      (Sara) Due Wed            │
│ DONE (8) ▸                                                       │
└──────────────────────────────────────────────────────────────────┘
```

| Topic | Design |
|---|---|
| Views | **List** grouped by status (collapsible groups), **Board** with three columns and drag between them. The view and filters are kept in the URL |
| Row / card | Status icon, title, assignee avatar, due date (overdue in `destructive`), priority icon, 🔗 link chip |
| Task sheet | Clicking a task opens a right `Sheet`: title, description, assignee, status, due date, priority, link, created by |
| New task | `Dialog` from [+ Task], + New, or "Create task" on a canvas element, review comment or chat message (the link is prefilled) |
| ✨ AI suggestions | Shown as a dashed card with **Accept** / **Dismiss** until a person accepts them |
| Submit warning | The canvas "Submit for review" dialog shows "N tasks from the last review are still open" |

**What each role can do in the UI**

| Action | Owner/Admin | Engineer | Requirements |
|---|---|---|---|
| View, create, assign | ✓ | ✓ | ✓ |
| Edit / complete own or assigned tasks | ✓ | ✓ | ✓ |
| Edit / delete anyone's task | ✓ | — | — |
| Accept / dismiss AI suggestions | ✓ | ✓ | ✓ |

**Empty:** "No tasks yet" + **New task**. On phones the Board view is hidden.

### S15 · Chat `/projects/:id/chat` (R17, R28)
People talking to each other.

```
┌───────────────────┬──────────────────────────────────────────┬──────────────┐
│ CHANNELS          │ # general                    🔍 📌 👥 8 │ Thread    [×]│
│ # general     •3  │──────────────────────────────────────────│──────────────│
│ # engineering     │ (Sara) v3 is submitted 🔗 v3             │ (Lina) …     │
│ + Add channel*    │ (Lina) Refunds need partial support      │  ↳ (Omar) …  │
│                   │        💬 2 replies                      │              │
│ DIRECT            │ (Omar) Updated 🔗 Payment service        │              │
│ ● Omar        •1  │                                          │              │
│ ○ Lina            │ Omar is typing…                          │              │
│ + New message     │ [ Message #general…  @  📎  🔗  ✨ ] Send │ [Reply…]     │
└───────────────────┴──────────────────────────────────────────┴──────────────┘
* Owner/Admin only
```

| Topic | Design |
|---|---|
| Layout | Three panes: conversation list (channels, then direct messages) · conversation · thread (opens on demand). The open conversation and thread are kept in the URL |
| Channels | `#general` for everyone. Owner/Admin see **+ Add channel** |
| Direct messages | With members of this project only. Online dot beside each name |
| Composer | @mention picker, 📎 attach, 🔗 link picker (diagram element, version, task, requirements message), ✨ AI. Links render as preview cards |
| Message hover actions | Reply in thread, react, pin, **Create task**, copy link, edit / delete own |
| Live cues | New messages, typing indicator, unread divider, online dots |
| ✨ AI | "Summarize unread" bar at the top of a busy conversation; `@ai` replies show the AI avatar |
| Other entry points | S9 **Message**, presence avatar **Message**, 💬 drawer on S18/S19 |

**Keep it distinct from S10.** Different name and icon (💬 Chat vs. 💬✨ Requirements), a channel list (S10 has none), people avatars instead of the AI. The empty `#general` says: "This chat is for your team. To add requirements, use Requirements chat →".

### S16 · Files `/projects/:id/files`

```
┌──────────────────────────────────────────────────────────────────┐
│ 📁 Files                                            [↑ Upload]   │
│ [All] [Requirements] [Chat] [Tasks]              [Type ▾]        │
├──────────────────────────────────────────────────────────────────┤
│ 📄 payments-brief.pdf   Lina   Requirements chat →   2 Dec  ⋯    │
│ 🖼 checkout-sketch.png  Sara   #general →            5 Dec  ⋯    │
└──────────────────────────────────────────────────────────────────┘
```

- `Table`; "From" links back to where the file was shared. "⋯": preview, download, delete (the uploader or Owner/Admin).
- **Empty:** "No files yet" + **Upload**.

### S17 · Project settings `/projects/:id/settings` (Owner/Admin)
`Tabs`:
- **General:** name, description, color, archive, delete (in a danger zone `Card`, confirm by typing the name).
- **Members:** `Table` with role `Select`, remove, transfer ownership.
- **Invites:** pending invites, resend, revoke.
- **Channels:** chat channels, rename, members, delete.

---

## 7. Canvas screens (desktop only, ADR-0020)

### S18 · Diagram editor `/projects/:id/diagrams/:diagramId`

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ← Payments / Checkout flow ▾  Draft · v3 in review  ↶ ↷ (●)(●) ✨AI▾ 💬 [Share] [Submit for review] │
├────┬─────────────────────────────────────────────────────────┬───────────────┤
│tool│                                                         │ ✨ AI panel   │
│bar │                     canvas                              │ or 💬 chat    │
│    │                                                         │ drawer        │
└────┴─────────────────────────────────────────────────────────┴───────────────┘
```

- No sidebar. Left: canvas toolbar. Right: the ✨ AI panel (Draft / Suggest / Review / Explain, R22) or the 💬 chat drawer, one at a time.
- Right-click a node: … **Create task**.
- **Submit for review** opens a dialog: version note, open tasks warning (S14), submit.

### S19 · Review view `/projects/:id/reviews/:versionId`

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ← Payments / Checkout flow · [v3 ▾] · In review   💬 14   💬   [Request changes] [Approve] │
├──────────────────────────────────────────────────────────┬───────────────────┤
│                read-only snapshot + comment pins          │ Comments          │
└──────────────────────────────────────────────────────────┴───────────────────┘
```

- Read-only canvas with comment pins; a comments panel on the right. **Approve** / **Request changes** for Owner/Admin only (R21). A comment's "⋯" has **Create task**.

---

## 8. Responsive (R3, R23)

| Width | Sidebar | Top bar | Screens |
|---|---|---|---|
| ≥1024px | Expanded (collapsible) | Everything | All |
| 768–1023px | Collapsed | Search as an icon | All except S18 / S19 ("use a desktop" notice) |
| <768px | Sheet from ☰ | Share and + New fold into one "⋯" menu; presence shows "+N" | Single column. Stat tiles 2 per row. S15 shows the conversation list, then the conversation; the thread opens full screen. S14 shows List only |

---

## 9. Routes

```
(workspace)/
├─ home/page.tsx                       S1   (new)
├─ my-tasks/page.tsx                   S2   (new)
├─ my-reviews/page.tsx                 S3   (new)
├─ insights/page.tsx                   S4   (new)
├─ notifications/page.tsx              S5
├─ settings/page.tsx                   S7
└─ projects/
   ├─ page.tsx                         S6
   └─ [projectId]/
      ├─ page.tsx                      S8 + S9 (?member=)
      ├─ requirements/page.tsx         S10
      ├─ diagrams/page.tsx             S11
      ├─ reviews/page.tsx              S12
      ├─ versions/page.tsx             S13  (new)
      ├─ tasks/page.tsx                S14  (new)
      ├─ chat/page.tsx                 S15
      ├─ files/page.tsx                S16  (new)
      └─ settings/page.tsx             S17
(canvas)/projects/[projectId]/
├─ diagrams/[diagramId]/page.tsx       S18
└─ reviews/[versionId]/page.tsx        S19
```

New frontend features this implies (folder-structure.md): `navigation` (sidebar, top bar, command menu), `tasks`, `insights` (stat tiles and charts), `files`. Chat channels and DMs extend the existing `chat` feature.

---

## 10. Left to the backend

Not decided here; the screens above only show the results.

- How each statistic is calculated (edits, turnaround, AI usage, "online").
- Task data rules (number of assignees, link types stored) and how AI-suggested tasks are produced.
- Notification triggers and email rules.
- Chat access rules (e.g. what happens to a removed member's DMs) and when the AI may post.
- Permission enforcement (the UI only hides what a role can't use).
- Real-time events and payloads.

---

## 11. Design decisions (owner, 2026-12-14)

| # | Question | Decision |
|---|---|---|
| L1 | Show per-member edit and comment counts to everyone, or only to Owner/Admin? | Everyone in the project sees them (S8, S9) |
| L2 | Can Requirements users open Diagrams? | No. They see versions through Reviews (S12) and Versions (S13) |
| L3 | Keep a global Insights screen, or let Home's stats cover it? | Keep Insights (S4) |
| L4 | Chart library | **Still open**: O9 in [README.md](README.md#open-items-not-yet-decided). A new dependency needs its own approval |
