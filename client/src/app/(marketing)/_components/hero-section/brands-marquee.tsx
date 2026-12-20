import type { CSSProperties } from "react"
import {
  SiAirbnb,
  SiFigma,
  SiGithub,
  SiLinear,
  SiMiro,
  SiNotion,
  SiShopify,
  SiSpotify,
  SiStripe,
  SiVercel,
} from "react-icons/si"

import { FadeUp } from "@/shared/components/animations/fade-up"
import { LogoLoop, type LogoItem } from "@/shared/components/animations/logo-loop"
import { MOTION } from "@/shared/lib/motion"

/*
 * Real brands for the portfolio landing (owner's choice, ADR-0027). The copy
 * deliberately makes no claim that these companies use Coordify.
 * Colors are CSS variables defined on .brands-marquee in (marketing)/styles.css.
 */
const BRANDS_MARQUEE_CONTENT = {
  ariaLabel: "Featured brands",
  brands: [
    { name: "Vercel", Icon: SiVercel, color: "var(--brand-vercel)" },
    { name: "Stripe", Icon: SiStripe, color: "var(--brand-stripe)" },
    { name: "Linear", Icon: SiLinear, color: "var(--brand-linear)" },
    { name: "Notion", Icon: SiNotion, color: "var(--brand-notion)" },
    { name: "Figma", Icon: SiFigma, color: "var(--brand-figma)" },
    { name: "GitHub", Icon: SiGithub, color: "var(--brand-github)" },
    { name: "Shopify", Icon: SiShopify, color: "var(--brand-shopify)" },
    { name: "Airbnb", Icon: SiAirbnb, color: "var(--brand-airbnb)" },
    { name: "Spotify", Icon: SiSpotify, color: "var(--brand-spotify)" },
    { name: "Miro", Icon: SiMiro, color: "var(--brand-miro)" },
  ],
} as const

const LOGOS: LogoItem[] = BRANDS_MARQUEE_CONTENT.brands.map(({ name, Icon, color }) => ({
  node: <Icon title={name} />,
  title: name,
  hoverColor: color,
}))

/* LogoLoop's sizing variables, pointed at the .brands-marquee tokens */
const LOOP_TOKENS = {
  "--logoloop-gap": "var(--marquee-gap)",
  "--logoloop-logoHeight": "var(--marquee-logo-height)",
} as CSSProperties

export function BrandsMarquee() {
  return (
    <FadeUp step={4} className="brands-marquee">
      <LogoLoop
        logos={LOGOS}
        speed={MOTION.marqueeSpeed}
        draggable={false}
        intro={false}
        ariaLabel={BRANDS_MARQUEE_CONTENT.ariaLabel}
        style={LOOP_TOKENS}
      />
    </FadeUp>
  )
}
