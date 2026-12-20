import { SectionHeading } from "../section-heading"

import { PricingPlans } from "./pricing-plans"

/*
 * Pro's price per user per month (owner, ADR-0038). The yearly total and the
 * "Save" badge are computed from it, so changing a price updates every line
 * that depends on it.
 */
const CURRENCY = "$"
const PRO_PRICE = { monthly: 15, yearly: 12 } as const
const PRO_YEARLY_TOTAL = PRO_PRICE.yearly * 12
const YEARLY_SAVING = Math.round((1 - PRO_PRICE.yearly / PRO_PRICE.monthly) * 100)

const PRICING_SECTION_CONTENT = {
  id: "pricing",
  heading: "Start free, go Pro when your team needs more AI",
  billing: {
    label: "Billing period",
    monthly: "Monthly",
    yearly: "Yearly",
    yearlySaving: `Save ${YEARLY_SAVING}%`,
  },
  currency: CURRENCY,
  included: "Included",
  excluded: "Not included",
  plans: [
    {
      id: "free",
      name: "Free",
      description: "For trying Coordify with a small team.",
      price: { monthly: 0, yearly: 0 },
      unit: "/ month",
      spokenUnit: "per month",
      note: { monthly: "Free forever, no card needed", yearly: "Free forever, no card needed" },
      cta: { label: "Get started", href: "/auth/sign-up", variant: "outline" },
      features: [
        { label: "Projects and members", included: true, note: "Up to 3 projects, 5 members each" },
        { label: "Live canvas, co-editing and presence", included: true },
        { label: "Project chat, comments and notifications", included: true },
        { label: "Tasks and versioned reviews", included: true },
        { label: "AI requirements chat with file attachments", included: true, note: "5 AI messages a day" },
        { label: "AI diagram drafts, suggestions and reviews", included: true, note: "Shares the 5 a day" },
        { label: "AI plain-language explanations", included: true, note: "Shares the 5 a day" },
        { label: "Longer AI conversations", included: false, note: "Standard context per conversation" },
      ],
    },
    {
      id: "pro",
      name: "Pro",
      description: "For teams that want AI on both sides.",
      badge: "Recommended",
      price: PRO_PRICE,
      unit: "/ user / month",
      spokenUnit: "per user per month",
      note: { monthly: "Billed monthly", yearly: `Billed ${CURRENCY}${PRO_YEARLY_TOTAL} per user yearly` },
      cta: { label: "Start with Pro", href: "/auth/sign-up?plan=pro", variant: "default" },
      features: [
        { label: "Projects and members", included: true, note: "Unlimited" },
        { label: "Live canvas, co-editing and presence", included: true },
        { label: "Project chat, comments and notifications", included: true },
        { label: "Tasks and versioned reviews", included: true },
        { label: "AI requirements chat with file attachments", included: true, note: "No daily limit" },
        { label: "AI diagram drafts, suggestions and reviews", included: true, note: "No daily limit" },
        { label: "AI plain-language explanations", included: true, note: "No daily limit" },
        { label: "Longer AI conversations", included: true, note: "Extended context per conversation" },
      ],
    },
  ],
} as const

/**
 * Landing Pricing section (ADR-0038): Free and Pro side by side, with a
 * Monthly / Yearly switch. Both cards list the same rows, so they compare at a
 * glance: a check for what the plan includes, a dash for what it doesn't.
 */
export function PricingSection() {
  const { id, heading, ...plans } = PRICING_SECTION_CONTENT
  const headingId = `${id}-heading`

  return (
    <section id={id} aria-labelledby={headingId} className="flex-column w-full scroll-mt-header gap-group">
      <SectionHeading id={headingId} text={heading} />
      <PricingPlans {...plans} />
    </section>
  )
}
