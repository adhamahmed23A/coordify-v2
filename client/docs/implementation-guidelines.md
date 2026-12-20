# Implementation Guidelines

> These are the rules for writing code that follows the approved architecture and design system.
> When a rule doesn't fit a situation, raise it and propose an ADR. Don't work around it silently.

## 1. Before you write code

1. Find the decision that governs what you're doing, in [architecture.md](architecture.md), [design-system.md](design-system.md) or an [ADR](adr/README.md).
2. For any Next.js API, read the relevant guide in `node_modules/next/dist/docs/`. This is Next 16, and APIs differ from older versions.
3. A new dependency, convention or pattern needs approval first. Propose it; don't add it.

## 2. Creating a component

1. **Decide where it lives:**
   - First check whether a shadcn component already does the job, and use it if it does (§ 5, shadcn first).
   - A primitive with no product knowledge goes in `shared/ui/` (prefer adding it with the shadcn CLI).
   - A generic composite goes in `shared/components/`.
   - Anything that knows a product entity goes in `features/<f>/components/`.
2. **Server or client?** Default to a Server Component. Add `"use client"` only for state, effects, event handlers, browser APIs or client-only libraries, and put it on the smallest component that needs it.
3. **Write it:**
   - A kebab-case file name and a named `PascalCase` export.
   - Props typed with an explicit `type <Name>Props`. Extend the primitive's props when wrapping one.
   - Variants with `cva`. Classes merged with `cn()`, and the caller's `className` applied last.
   - Interactive elements get `data-slot` attributes, following shadcn's convention.
4. **Put the component's content in one object at the top of its file** (A23):
   - Name it `<COMPONENT>_CONTENT` (e.g. `BANNER_CONTENT`, `THEME_TOGGLE_CONTENT`), declared with `as const`, above the component in the same file. No separate constants files.
   - It holds **everything a user reads or that points somewhere**: visible copy, URLs, aria-labels, screen-reader text, option lists. Class names stay in the JSX, except combinations used more than once: those get a name in the feature's `styles.css` (repeated inside one feature) or in `globals.css` (repeated across features), ADR-0032. Route groups without a feature keep their `styles.css` (ADR-0024).
   - The JSX reads from it (`{BANNER_CONTENT.message}`) and never hard-codes strings.
   ```tsx
   const BANNER_CONTENT = {
     message: "This application is a demo. Follow the progress on",
     link: { label: "GitHub", href: "https://github.com/…", newTabHint: "(opens in a new tab)" },
     dismissLabel: "Dismiss banner",
   } as const
   ```
5. **Cover every state** from the [state matrix](design-system.md#9-focus-and-interaction-states-d19): hover, active, focus-visible, disabled, invalid and loading.
6. **Accessibility:** use semantic elements, label every control, make sure everything works with a keyboard, and never use color as the only signal.
7. **Add a story** for `shared/*` components and key presentational feature components, covering both themes. Add a test when the component has logic.

## 3. Adding shadcn components

1. Run `pnpm dlx shadcn add <component>` from `client/`. The output goes to `src/shared/ui/`, per `components.json`.
2. **Change its `cn` import** to `import { cn } from "@/shared/lib/utils"`. The CLI writes `from "cn"`, but the configured `cn` in `utils.ts` knows the custom font sizes (`text-caption`); without it, a later text color class drops `text-caption`. ESLint flags a direct import. This is the only edit made to a generated file.
3. **Use it as it is.** Don't edit the generated file to match the design system. Tokens and the compatibility layer handle text size, shadows, focus, floating borders and overlays ([design-system.md § 15](design-system.md#15-shadcn-compatibility-layer-adr-0022), ADR-0022).
4. Check it in both themes. If something doesn't match, fix it with a token or one documented rule in `src/shared/styles/shadcn-theme.css`, never by forking the component.
5. Never edit a primitive just to fit one feature. Wrap it, or add a variant.

## 4. Organizing a feature

1. Create `src/features/<feature>/` with only the subfolders you need (see [folder-structure.md](folder-structure.md#feature-anatomy)).
2. Export the feature's public surface from `index.ts`. Other features and `app/` import only `@/features/<feature>`.
3. Route files in `app/` stay thin: read params, prefetch, compose. Logic lives in the feature.
4. If two features need the same code, export it from the owning feature's `index.ts`. If it's generic, move it to `shared/`.

## 5. Reusing components

- **shadcn components come first** (owner rule, 2026-12-12; ADR-0017 amendment). Build UI from shadcn's predefined components whenever one fits the job: `Card`, `Button`, `Badge`, `Dialog`, `Tabs`, `Input` and so on. If it isn't in `shared/ui/` yet, add it with the CLI (§ 3) and use it as it is. Build an element by hand only when shadcn has no component for it. Never recreate a shadcn component's look with utility classes: a `div` with `rounded-xl border bg-card` should be a `Card`.
- Check `shared/ui` and `shared/components` before building anything new.
- Prefer composition (`children`, render props, slots) over adding boolean props.
- When a feature component becomes useful elsewhere, export it from the feature's `index.ts` instead of copying it.
- Duplicate code only when the two uses are likely to diverge. Otherwise extract it.

## 6. Custom hooks

- Name hooks `use-<thing>.ts`, exporting `use<Thing>`. Each hook does one job.
- **Data hooks** wrap TanStack Query with the feature's query options. Components don't call `useQuery` with inline keys.
- **Generic hooks** (media queries, debounce) go in `shared/hooks/` and must not know about features.
- Return stable values. Memoize (`useMemo`/`useCallback`) only when profiling shows a need, or when a dependency array or memoized child relies on a stable reference. (The React Compiler is not enabled. Enabling it would be a separate decision.)
- Hooks that subscribe to sockets or Yjs must clean up their subscriptions on unmount.

## 7. API requests

1. **Never call `fetch` directly for the NestJS API.** Use the typed clients in `shared/api/`.
2. **Server Components** use the server client, which forwards cookies and imports `server-only`. **Client components** use the browser client through TanStack Query.
3. **Define the keys and options once** in `features/<f>/api/<thing>-queries.ts`:
   ```ts
   export const commentKeys = { byVersion: (versionId: string) => ["comments", versionId] as const };
   export const commentsQuery = (client: ApiClient, versionId: string) =>
     queryOptions({ queryKey: commentKeys.byVersion(versionId), queryFn: () => unwrap(client.GET(...)) });
   ```
4. **Prefetch in RSC:** `await queryClient.prefetchQuery(commentsQuery(serverClient, id))`, then wrap the island in `<HydrationBoundary state={dehydrate(queryClient)}>`.
5. **Mutations** live in `use-<verb>-<thing>.ts`. On success, update the cache with `setQueryData` or invalidate the precise keys. Never refetch everything.
6. **Optimistic updates** are only for fast, low-risk actions (chat, comments, read state), and always come with a rollback.
7. **Live events:** handle the feature's socket events in a feature hook (for example `use-chat-live-updates.ts`) that updates the same query keys.
8. When the backend contract changes, regenerate the types. Never edit `generated/`.

## 8. Error handling

- Let `ApiError` flow. Don't catch errors just to log them; the boundaries and the global handlers already do that.
- **On the server:** `notFound()` for 404 and `redirect()` for 401. Anything else is thrown to `error.tsx`.
- **In client queries:** render an inline error state with a retry for the failed section.
- **In mutations:** show field errors through `setError` and other errors through a toast with a clear, human message (see the UX copy rules below).
- Wrap risky widgets (the AI panel, comments, previews) in their own error boundary.
- Log through `shared/lib/logger.ts` only. Never include tokens or personal data.

**Copy for errors** says what happened and what to do next, in plain words, without blaming the user.
For example: "Couldn't save your comment. Check your connection and try again."

## 9. State management

Use this table to decide where a piece of state goes:

| Question | If yes, use |
|---|---|
| Does it come from the server? | TanStack Query |
| Is it diagram content, a cursor or a selection that others see? | Yjs doc / awareness |
| Should it survive a reload, or be shareable by link? | URL (nuqs) |
| Is it form input? | React Hook Form |
| Do several unrelated components in one feature share it? | A Zustand store in `features/<f>/stores/` |
| None of the above? | `useState` in the component |

Rules:
- Zustand stores are small and per feature (`useCanvasUiStore`). Read from them with selectors. There is no global "app store".
- Never copy Query data into Zustand or local state. Derive what you need during render.
- Never mutate React Flow state as a source of truth. Change the Y.Doc, and let the binding update React Flow.
- Group related Yjs changes in one `doc.transact()` so they sync and undo as a single change.

## 10. Forms

1. Write the schema in `features/<f>/schemas/<thing>-schema.ts` and infer the type with `z.infer<typeof thingSchema>`.
2. Use `useForm({ resolver: zodResolver(thingSchema), defaultValues })` with shadcn's field components.
3. Submit through a mutation hook. Disable the submit button and show the spinner while it's pending.
4. Map server `fieldErrors` with `setError`. Show other errors at the form level.
5. Every field has a visible label. Errors are linked with `aria-describedby`, and focus moves to the first invalid field.
6. Reset the form on success, or close its dialog.

## 11. Applying design tokens

- **Colors:** use semantic utilities only (`bg-background`, `text-muted-foreground`, `border-border-strong`, `bg-primary`). **No raw hex or oklch values, and no Tailwind palette colors** (`bg-zinc-100`) in components.
- **Status:** use the success, warning, info and destructive token pairs, always with an icon or label.
- **Diagram and presence colors:** use the `--diagram-*` and `--presence-*` tokens only, through their helpers.
- **Typography:** use the `text-*` scale. `text-sm` is the 15px UI size, `text-base` is 16px body copy (ADR-0025), and `text-caption` (13px) is for secondary text. Don't use arbitrary font sizes (`text-[14px]`).
- **Spacing:** spacing between elements uses **only** the gap tokens: `gap-icon`, `gap-inline`, `gap-field`, `gap-stack`, `gap-group`, `gap-section` ([design-system.md § 5](design-system.md#gap-scale-d27)). No raw numbers like `gap-4`. Page edges use `px-page` / `py-page` (D28), never raw padding. Padding inside a component may use the Tailwind scale. Avoid arbitrary values; if one seems necessary, raise it as a token proposal.
- **Radius:** use `rounded-lg` for controls and `rounded-xl` for cards and panels.
- **Never use `shadow-*`** (D11).
- **Icons:** use lucide only, and sizes from the icon scale only (`size-3`, `3.5`, `4`, `5`, `6`, `10`). Never set `strokeWidth` on an icon; the provider sets it. Icon-only buttons need an `aria-label` or `sr-only` text ([design-system.md § 14](design-system.md#14-icons-d25-adr-0021)).
- **Motion:** use the duration and easing tokens. Every animation respects `motion-reduce:`.
- **Dark mode:** never branch on the theme in JavaScript to choose colors. Tokens handle it.

## 12. Testing

| What | How |
|---|---|
| Utilities, stores, hooks | Vitest unit tests, colocated (`thing.test.ts`) |
| Components | Vitest + RTL. Query by role or label, use `user-event` for interaction, mock API modules with `vi.mock` |
| Visual and states | Storybook stories for all states and both themes. Keep a11y addon warnings at zero |
| Journeys | Playwright specs in `tests/e2e/` for J1–J4. Co-editing uses two browser contexts |

- Test behavior that users can observe, not implementation details.
- Every bug fix includes a test that fails without the fix.
- Don't snapshot whole components.

## 13. Consistency checklist (for every PR)

- [ ] Files are in the right layer, and the import rules hold (lint passes)
- [ ] File names are kebab-case and exports are named
- [ ] No raw colors, arbitrary sizes or shadows. Tokens only
- [ ] All interactive states are implemented, and focus is visible
- [ ] Works with a keyboard, controls are labeled, color isn't the only signal
- [ ] Loading, empty and error states are handled
- [ ] Server data goes through Query, the diagram through Yjs, and UI state through Zustand or the URL
- [ ] API calls use the typed client. Generated types weren't edited
- [ ] Tests and stories were added or updated
- [ ] Docs or an ADR were updated if a decision or convention changed
