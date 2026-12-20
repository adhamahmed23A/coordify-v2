# ADR-0038: Landing Pricing section, Free and Pro with a billing switch

- **Status:** Accepted
- **Date:** 2026-12-14
- **Decision ids:** A37

## Context
The navbar has linked to `#pricing` since the header was built, but no section existed, and no requirement defines plans or prices. The landing is a portfolio piece (R2, R7) that should still read like a real product (R18). The owner decided the plans on 2026-12-14:

- Two plans: **Free** and **Pro**. AI calls are what Pro pays for.
- Free gets **5 AI messages a day**, shared by all of a member's AI use (chat, drafts, reviews, explanations), so the requirements chat (R12, R24) still works on Free.
- Each AI conversation has a **context limit**: standard on Free, extended on Pro.
- Pro costs **$15 per user per month**, or **$12 billed yearly** ($144), shown as "Save 20%".

## Problem
How do we show the two plans so they compare at a glance, using what the landing already has?

## Alternatives considered
| Topic | Options | Chosen |
|---|---|---|
| Plans | Free / Team / Enterprise; Free / Pro / Team / Enterprise; one "free in beta" card; **Free / Pro** | Free / Pro (owner) |
| Billing | **Monthly / Yearly switch**; monthly only | A switch with a yearly discount (owner) |
| Comparison | A separate shadcn `Table`; an FAQ (`Accordion`); **the same rows inside each card** | Rows inside each card (owner): no new component, and it reads well on phones, where a table would scroll sideways |
| Look | **Reuse the Features card treatment**; plain cards; a new effect | Reuse: no new dependency (owner) |
| Switch | **Stock shadcn `Tabs`**; a `ToggleGroup` (new CLI add); a hand-built segmented control | `Tabs`, already in `shared/ui/`. One panel holds the cards, so the tabs control real content |

## Decision
**Files** in `(marketing)/_components/pricing-section/`:
- `pricing-section.tsx` (server): `id="pricing"`, the `SectionHeading`, and `PRICING_SECTION_CONTENT` with every string, price, note and link (A23). Added last in `page.tsx`, after the Workspace section.
- `pricing-plans.tsx` (client): the billing state and the stock `Tabs` switch (Monthly, Yearly with a `secondary` "Save 20%" `Badge`). The cards sit in one `TabsContent` whose `value` follows the switch, so they stay mounted and the tabs point to a real panel.
- `pricing-card.tsx` (client): one plan.

**Layout:** two cards in a grid, `md:grid-cols-2`, one column on phones, `gap-stack`, `max-w-240` (960px) and centered. Two cards stretched to the Features width (1200px) would leave long, empty rows.

**Card:** built like a Features card: `FadeUp` `li` (steps 1 and 2) → `SpotlightSurface` → the stock `Card` with `.marketing-spotlight-card`.
1. `CardHeader`: the plan name as an `h3` in `CardTitle` (`text-lg`) and a `CardDescription` (`marketing-body`). The highlighted plan has a "Recommended" `Badge` in `CardAction`.
2. Price: `text-4xl font-semibold tracking-tight`, followed by the unit (`text-caption text-muted-foreground`) and a note line ("Billed monthly", "Billed $144 per user yearly", "Free forever, no card needed"). Magic UI `NumberTicker` counts to the new value when the billing changes, and from 0 the first time the card is seen, on `MOTION.numberSpring` (settles in ~0.9s; the upstream spring took ~2.6s and lingered on "$14"). Pro's yearly total ("Billed $144 per user yearly") and the switch's "Save 20%" are computed from `PRO_PRICE`, so they follow a price change. Under reduced motion it is plain text.
3. A full-width CTA link (`buttonVariants`, `lg`): Free is `outline` "Get started" → `/auth/sign-up`; Pro is `default` "Start with Pro" → `/auth/sign-up?plan=pro`. One primary button per region.
4. A `Separator`, then the comparison: **the same eight rows in both cards**. Included: lucide `Check` in `text-primary`. Not included: `Minus` in `text-muted-foreground`, with a muted label. A row can carry a note under its label (`text-caption text-muted-foreground`) for limits, such as "5 AI messages a day". When one plan's row has a note, the same row has one on every plan (Pro's AI rows say "No daily limit"), so the rows line up across the cards. The icon sits in a one-line-tall box (`h-lh`), so it stays on the label's first line when a note follows.
5. The highlighted plan has a `--primary` Magic UI `BorderBeam` over the surface's border (one lap every 8s), inside a wrapper that clips it to the card: the beam's mask only shows it on the border, but its square still reaches past the card at the corners and scrolled the page sideways on phones. It loops, so it isn't rendered under reduced motion.

**Accessibility**
- Each row starts with `sr-only` "Included: " or "Not included: ", so neither the icon nor the color carries the meaning alone.
- The visual price is `aria-hidden`. A polite `aria-live` `sr-only` line gives the whole price ("$12 per user per month. Billed $144 per user yearly."), so screen readers hear the result of a switch, not every frame of the count.
- The switch is keyboard-operable through Base UI Tabs (arrow keys).

**Left to the backend**
- Checkout and payments, and what `?plan=pro` does after sign-up.
- Enforcing the plan limits: projects and members on Free, the 5 AI messages a day, and the context limit of each AI conversation.

## Reasoning
Two plans keep the section as short as the rest of the landing. Showing the same rows in both cards makes the difference visible without a table, and the notes carry the limits that a check alone can't show. Reusing `SpotlightSurface`, `NumberTicker` and `BorderBeam` adds no dependency and keeps the section in the same visual language as Features (ADR-0030).

## Trade-offs and consequences
- The prices and limits are copy, not data. If the backend gets real plans, the content object becomes the fallback or is replaced by fetched plans.
- A third plan would need a third grid column from `lg` and a wider `max-w`.
- The motion exceptions in design-system § 8 now also cover the pricing cards' spotlight, beam and counting price (landing only).
