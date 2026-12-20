"use client"

import { useState } from "react"

import { FadeUp } from "@/shared/components/animations/fade-up"
import { Badge } from "@/shared/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs"

import { PricingCard, type Billing, type PricingCardLabels, type PricingPlan } from "./pricing-card"

type PricingPlansProps = PricingCardLabels & {
  billing: { label: string; monthly: string; yearly: string; yearlySaving: string }
  plans: readonly PricingPlan[]
}

/**
 * The billing switch and the plan cards (ADR-0038). The switch is the stock
 * shadcn Tabs; the cards sit in one panel whose value follows the switch, so
 * the cards stay mounted and their prices count to the new value.
 */
export function PricingPlans({ billing: switchLabels, plans, ...labels }: PricingPlansProps) {
  const [billing, setBilling] = useState<Billing>("monthly")

  return (
    <Tabs value={billing} onValueChange={(value: Billing) => setBilling(value)} className="w-full">
      {/* The Tabs root sets its own gap; this column spaces the switch and the cards */}
      <div className="flex-column w-full gap-group">
        <FadeUp inView>
          <TabsList aria-label={switchLabels.label}>
            <TabsTrigger value="monthly" className="px-3">
              {switchLabels.monthly}
            </TabsTrigger>
            <TabsTrigger value="yearly" className="px-3">
              {switchLabels.yearly}
              <Badge variant="secondary">{switchLabels.yearlySaving}</Badge>
            </TabsTrigger>
          </TabsList>
        </FadeUp>
        <TabsContent value={billing} className="w-full">
          {/* Two columns from md, one on phones; narrower than Features, since two cards at 1200px would stretch */}
          <ul className="mx-auto grid w-full max-w-240 grid-cols-1 gap-stack md:grid-cols-2">
            {plans.map((plan, index) => (
              <PricingCard key={plan.id} plan={plan} billing={billing} step={index + 1} {...labels} />
            ))}
          </ul>
        </TabsContent>
      </div>
    </Tabs>
  )
}
