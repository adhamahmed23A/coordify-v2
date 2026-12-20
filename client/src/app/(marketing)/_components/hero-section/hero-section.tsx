import Link from "next/link"

import { FadeUp } from "@/shared/components/animations/fade-up"
import { buttonVariants } from "@/shared/ui/button"

import { Announcement } from "./announcement"
import { BrandsMarquee } from "./brands-marquee"
import { HeroSilk } from "./hero-silk"

const HERO_SECTION_CONTENT = {
   id: "#",
  heading: "Design system architecture together, in sync",
  description:
    "Describe what you need in a chat, with AI helping along the way. Engineers turn it into a live architecture diagram, and the whole team reviews every version together.",
  actions: {
    primary: {
      label: "Get started now",
      href: "/auth/sign-up",
      variant: "default",
    },
    secondary: {
      label: "See how it works",
      href: "#how-it-works",
      variant: "ghost",
    },
  },
} as const

export function HeroSection() {
  const { id,heading, description, actions } = HERO_SECTION_CONTENT
const headingId = `${id}-heading`
  return (
    // relative isolate: the Silk background is sized to this section and stays behind its content
    <section id={id} aria-labelledby={headingId}  className="flex-column relative isolate w-full gap-group">
      <HeroSilk />

      <Announcement />
      <div className="marketing-column max-w-180 gap-stack text-center">
        <FadeUp as="h1" step={1} className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-balance">
          {heading}
        </FadeUp>
        <FadeUp as="p" step={2} className="marketing-body">
          {description}
        </FadeUp>
      </div>
   
      <FadeUp step={3} className="flex flex-wrap justify-center items-center gap-inline">
        {Object.values(actions).map(({ href, label, variant }) => (
          <Link key={label} href={href} className={buttonVariants({ variant, size: "lg" })}>
            {label}
          </Link>
        ))}
      </FadeUp>
      <BrandsMarquee />
    </section>
  )
}
