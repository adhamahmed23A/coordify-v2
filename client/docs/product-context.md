# Product Context

> Gate 1, approved 2026-12-11. Other documents cite these requirement ids instead of repeating them.

## What Coordify is

Coordify is a **collaborative workspace for designing the system architecture of large projects**.
Non-technical people describe what they need. Software engineers turn that into an architecture diagram.
Both groups collaborate in real time, with AI assistance on both sides.

## Requirements

### Audience and goals
- **R1** Two user groups: non-technical users and software engineers.
- **R2** It is meant to be a production-grade product that also serves as a portfolio piece.
- **R7** When production and portfolio goals conflict, **portfolio wins**: prefer choices that show depth and skill.

### Core product
- **R5** A collaborative workspace for generating system designs and architecture for large projects.
- **R6** The two groups have **separate experiences**: mostly different parts of the app, connected at specific points.
- **R8** Manual authoring is the core. AI assistance sits on top of it.
- **R9** Non-technical users provide requirements. Engineers turn them into the system design.
- **R10** The design artifact is a **visual diagram on a canvas**.
- **R12** Non-technical users enter requirements through a **conversational AI chat**.
- **R24** The requirements **are the chat transcript itself**. There is no separate structured summary, and engineers read the conversation.
- **R22** Engineer-side AI can draft a diagram from the requirements, make inline suggestions, review the design, and explain it in plain language for non-technical users.
- **R26** In the requirements chat, users can **attach files** (briefs, specs, screenshots) as context. The AI reads them, and the files stay in the transcript, so engineers see them too (owner, 2026-12-12).

### Review and approval
- **R13** Engineers submit a design. Non-technical users review it and comment.
- **R20** Submitting creates a **versioned snapshot**. Engineers keep working on the draft, and there is a version history.
- **R21** Only an **Owner/Admin** gives final approval. Requirements members comment.

### Structure and roles
- **R14** The hierarchy is **Project → Diagrams**. There is no organization or workspace layer; people are invited to projects directly.
- **R15** Roles are **Owner/Admin**, **Requirements** (non-technical) and **Engineer**. There are no viewer or guest roles.
- **R16** A person's role is set **per project**. The same person can be Requirements in one project and Engineer in another.

### Collaboration
- **R4** Real-time is core: live data updates, presence, co-editing, and chat/notifications.
- **R17** Human communication happens through canvas comments, project chat, in-app notifications and email notifications.
- **R27** Each project has a **task list**. Any member can create and assign tasks to members of that project (title, assignee, status, due date, priority). A task can link to a diagram element, review comment, version or message. AI can suggest tasks (from review feedback and requirement gaps), and a person must accept them. Every user also sees **their own tasks across all projects** (owner, 2026-12-14).
- **R28** Project chat has **channels** (`#general` for everyone, more added by Owner/Admin), **threads**, and **direct messages** between members of the same project. This extends R17 without changing it (owner, 2026-12-14). Screen: [app-layout.md S15](app-layout.md#s15--chat-projectsidchat-r17-r28).
- **R29** **Statistics:** a personal dashboard (Home, Insights) across the user's projects, and per-project stats with the members taking part and each member's activity and tasks. Screens: [app-layout.md](app-layout.md) S1, S4, S8, S9. How the numbers are calculated is a backend decision (owner, 2026-12-14).

### Platform and quality
- **R3** Desktop-first, responsive down to tablet and phone.
- **R23** The canvas (editor and review) is **desktop-only**. Smaller screens get everything else, plus a "use a desktop" notice on canvas routes.
- **R25** Review and approval therefore happen on desktop. This consequence was accepted.
- **R18** There is one minimal public landing page. Everything else requires sign-in.
- **R19** The app is English only. The accessibility target is **WCAG 2.1 AA**.
- **R11** The visual references are Notion and Linear.

## User journeys

| Id | Journey |
|---|---|
| J1 | An Owner creates a project and invites members, assigning each a per-project role (Admin / Requirements / Engineer). |
| J2 | A Requirements user describes the project to the AI chat. The transcript becomes the requirements. |
| J3 | An Engineer reads the transcript and builds the diagram on the canvas with others live (presence, co-editing, AI draft / suggestions / review / explain), then submits a versioned snapshot. |
| J4 | Requirements users are notified and open the review view on desktop. They comment on elements. The Owner/Admin approves the version or sends it back, and the engineer iterates on the draft. |

Project chat and in-app and email notifications are available throughout.

## Screens

Landing · Sign in · Sign up · Accept invite · Projects list · Project overview · Requirements AI chat · Diagram list ·
Diagram canvas editor · Reviews list · Review view · Version history · Project chat · Notifications inbox ·
Project settings & members · Account settings

Added 2026-12-14 (ADR-0036): Home · My tasks · My reviews · Insights · Project tasks (R27) · Member panel · Files.
Each screen's layout is in [app-layout.md](app-layout.md) (S1–S19).

## Edge cases the design must handle

- Concurrent edits to the same diagram element
- Disconnect and reconnect, including edits made while offline
- Edits made while a version is in review (the snapshot is frozen; the draft keeps changing)
- Requirements changing after a version was approved
- A member being removed, or their role changed, while they are online
- AI failures, slow responses and cancelled streams
- Large diagrams (performance)
