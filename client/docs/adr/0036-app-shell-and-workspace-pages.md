# ADR-0036: App shell (sidebar + top bar) and the workspace pages

- **Status:** Accepted
- **Date:** 2026-12-14
- **Decision ids:** A35, R27, R28, R29

## Context
Architecture § 4–5 (ADR-0012) already gives the `(workspace)` group a collapsible sidebar (D13) and a top bar with breadcrumbs, presence and the notification bell, but it doesn't say what goes in them. The owner asked for three things the accepted screens don't cover: statistics for the user and per project with the members taking part, a task list per project and per user (R27), and chat with members inside a project, including direct messages (R28). The full spec is [app-layout.md](../app-layout.md).

## Problem
How should the sidebar and the top bar be organized, and where do the new pages fit, so that a user in many projects can move quickly and the project's pages read as the steps that produce the system design (J2–J4)?

## Alternatives considered
| Topic | Options | Chosen |
|---|---|---|
| Projects in the sidebar | Project switcher at the top, the whole sidebar changes per project (Vercel, Slack); **expandable project list under global pages** (Linear, Notion) | Expandable list: one click between projects, matches the visual references (R11) |
| Project sub-menu order | Alphabetical; **the pipeline order** (Requirements → Diagrams → Reviews → Versions) with step status | Pipeline order: the menu shows where the project stands |
| Sidebar vs. top bar | Everything in the sidebar; **sidebar for navigation, top bar for page actions** | Split: the sidebar stays the same; the top bar changes with the page |
| Project stats and members | Separate Insights page per project; **on the Overview**, member details in a side panel | Overview: the first page of a project shows its state and people |
| Member details | Own route; **Sheet on the Overview kept in the URL (`?member=`)** | Sheet with nuqs (A10): linkable without a new route |
| Chat with members | One project channel only; **channels + threads + DMs scoped to the project** | Channels + DMs, scoped to the project (R14) |
| Canvas | Collapsed icon sidebar; **no sidebar, canvas top bar** | No sidebar: keeps the full-bleed canvas group (ADR-0020) |

## Decision
Adopt [app-layout.md](../app-layout.md): the shell, the global pages (Home, Inbox, My tasks, My reviews, Insights, Projects, Account), the project pages (Overview with member panel, Requirements, Diagrams, Reviews, Versions, Tasks, Chat, Files, Settings), the canvas top bar, the role visibility tables, the screen index (S1–S19) and the routes in its § 9. `/home` becomes the default destination after sign-in instead of `/projects`.

## Reasoning
- The pipeline-ordered sub-menu turns the journeys J2–J4 into the navigation itself, which serves both user groups (R1, R6).
- Per-project role visibility follows R16; the sidebar and Overview already had to be role-aware (architecture § 4).
- Every screen shares one frame (sidebar highlight, breadcrumb, screen header with the sidebar's icon, its own empty state), so screens are easy to tell apart by their content.
- Only a chart library is new on the frontend (open item O9).
- It shows depth (R7): live tasks, AI-suggested tasks, cross-project dashboards.

## Trade-offs and consequences
- More screens and four new frontend features (`navigation`, `tasks`, `insights`, `files`).
- Backend decisions (statistics calculations, task data rules, notification triggers, chat access rules, real-time events) are deliberately left out of this ADR and the spec (app-layout § 10).
- A chart library must be chosen and approved before Home, Insights and Overview are built (open item O9).
- Updated with this decision: architecture.md § 4 (routes, role visibility), § 5 (layout table) and § 10 (sign-in redirect to `/home`); folder-structure.md (new features); R27–R29 in product-context.md.

## Resolved questions (owner, 2026-12-14: defaults kept)
- Per-member edit and comment counts are visible to every project member.
- Requirements users don't see Diagrams; they see versions through Reviews and Versions.
- The global Insights screen (S4) stays.
- The chart library is still open (O9 in [docs/README.md](../README.md#open-items-not-yet-decided)), because a new dependency needs its own approval.
