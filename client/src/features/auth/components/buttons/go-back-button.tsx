import { buttonVariants } from "@/shared/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

const GO_BACK_BUTTON_CONTENT = {
  label: "Go back to home",
  href: "/",
} as const

export function GoBackButton() {
  const { label, href } = GO_BACK_BUTTON_CONTENT
  return (
    <Link href={href} className={buttonVariants({ variant: "ghost" })}>
      <ArrowLeft />
      {label}
    </Link>
  )
}
