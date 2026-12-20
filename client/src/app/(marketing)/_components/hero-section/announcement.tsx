import Link from "next/link"

import { FadeUp } from "@/shared/components/animations/fade-up"
import { Badge } from "@/shared/ui/badge"

const ANNOUNCEMENT_CONTENT = {
  badge: {
    label: "New",
    variant: "default",
  },
  text: "AI now drafts a diagram for your project",
  link: {
    label: "See how",
    href: "#features",
  },
} as const

export function Announcement() {
  const { badge, text, link } = ANNOUNCEMENT_CONTENT

  return (
    <FadeUp className="flex w-fit max-w-full min-w-0 items-center gap-inline rounded-full border border-glass-edge bg-glass py-1 pr-3 pl-1 text-caption text-on-glass">
      <Badge variant={badge.variant}>{badge.label}</Badge>
      <span className="announcement-text min-w-0 truncate">{text}</span>
      <Link href={link.href} className="shrink-0">
        {link.label}
      </Link>
    </FadeUp>
  )
}
