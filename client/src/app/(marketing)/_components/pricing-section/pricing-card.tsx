"use client"

import Link from "next/link"
import { Check, Minus } from "lucide-react"

import { BorderBeam } from "@/shared/components/animations/border-beam"
import { FadeUp } from "@/shared/components/animations/fade-up"
import { NumberTicker } from "@/shared/components/animations/number-ticker"
import { SpotlightSurface } from "@/shared/components/animations/spotlight-surface"
import { usePrefersReducedMotion } from "@/shared/hooks/use-prefers-reduced-motion"
import { MOTION } from "@/shared/lib/motion"
import { cn } from "@/shared/lib/utils"
import { Badge } from "@/shared/ui/badge"
import { buttonVariants } from "@/shared/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card"
import { Separator } from "@/shared/ui/separator"

export type Billing = "monthly" | "yearly"

export type PricingPlan = {
  id: string
  name: string
  description: string
  /** Shown on the highlighted plan, which also gets the border beam */
  badge?: string
  price: Record<Billing, number>
  unit: string
  /** The unit as read aloud, e.g. "per user per month" */
  spokenUnit: string
  note: Record<Billing, string>
  cta: { label: string; href: string; variant: "default" | "outline" }
  /**
   * The same rows on every plan, so the cards compare row by row. A note adds a
   * line under its row, so when one plan's row has a note, give the same row a
   * note on every plan, or the rows below it stop lining up across the cards
   */
  features: readonly { label: string; included: boolean; note?: string }[]
}

export type PricingCardLabels = {
  currency: string
  /** Screen-reader prefix of a row, since the check and the dash are icons */
  included: string
  excluded: string
}

type PricingCardProps = PricingCardLabels & {
  plan: PricingPlan
  billing: Billing
  /** Entrance step: each card starts MOTION.stagger (100ms) later */
  step: number
}

/* The highlighted plan's border beam (Magic UI BorderBeam, ADR-0030): one slow lap every 8s */
const PLAN_BEAM = { size: 120, duration: 8 } as const

/**
 * One plan (ADR-0038), built like a Features card: the stock shadcn Card inside
 * a SpotlightSurface, which draws the surface, the border and the cursor
 * spotlight. The price counts to its new value when the billing changes
 * (NumberTicker); screen readers get the whole price from a polite live region
 * instead of every frame of the count.
 */
export function PricingCard({ plan, billing, step, currency, included, excluded }: PricingCardProps) {
  const reducedMotion = usePrefersReducedMotion()
  const { name, description, badge, unit, spokenUnit, cta, features } = plan
  const price = plan.price[billing]
  const note = plan.note[billing]

  return (
    <FadeUp as="li" step={step} inView className="relative rounded-xl">
      <SpotlightSurface className="h-full rounded-xl">
        <Card className="marketing-spotlight-card h-full">
          <CardHeader>
            {/* CardTitle is a div: the h3 inside gives the card its heading and inherits the title styles */}
            <CardTitle className="text-lg">
              <h3>{name}</h3>
            </CardTitle>
            <CardDescription className="marketing-body">{description}</CardDescription>
            {badge && (
              <CardAction>
                <Badge>{badge}</Badge>
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-group">
            <div className="flex flex-col gap-field">
              <p aria-hidden="true" className="flex items-baseline gap-icon">
                <span className="text-4xl font-semibold tracking-tight">
                  {currency}
                  {reducedMotion ? price : <NumberTicker value={price} spring={MOTION.numberSpring} />}
                </span>
                <span className="text-caption text-muted-foreground">{unit}</span>
              </p>
              <p aria-hidden="true" className="text-caption text-muted-foreground">
                {note}
              </p>
              <p aria-live="polite" className="sr-only">
                {`${currency}${price} ${spokenUnit}. ${note}.`}
              </p>
            </div>
            <Link href={cta.href} className={cn(buttonVariants({ variant: cta.variant, size: "lg" }), "w-full")}>
              {cta.label}
            </Link>
            <Separator />
            <ul className="flex flex-col gap-stack">
              {features.map((feature) => (
                <li key={feature.label} className="flex gap-icon">
                  {/* One line tall, so the icon centers on the label's first line even when a note follows */}
                  <span className="flex h-lh shrink-0 items-center">
                    {feature.included ? <Check className="text-primary" /> : <Minus className="text-muted-foreground" />}
                  </span>
                  <span className="flex flex-col">
                    <span className={cn(!feature.included && "text-muted-foreground")}>
                      <span className="sr-only">{`${feature.included ? included : excluded}: `}</span>
                      {feature.label}
                    </span>
                    {feature.note && <span className="text-caption text-muted-foreground">{feature.note}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </SpotlightSurface>
      {/*
        Over the surface's border, on the highlighted plan only. A loop, so it stays off under reduced motion.
        The beam's mask only shows it on the border, but its square still sticks out past the card at the
        corners, which scrolled the page sideways on phones: this wrapper clips it to the card
      */}
      {badge && !reducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
          <BorderBeam {...PLAN_BEAM} />
        </div>
      )}
    </FadeUp>
  )
}
