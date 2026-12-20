import Link from "next/link"

import { FadeUp } from "@/shared/components/animations/fade-up"
import { Logo } from "@/shared/icons/logo"
import { cn } from "@/shared/lib/utils"
import { Badge } from "@/shared/ui/badge"
import { buttonVariants } from "@/shared/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card"

const AUTH_NOT_FOUND_CONTENT = {
  badge: "404",
  title: "Page not found",
  description: "This page doesn't exist or has moved. Pick up where you meant to go:",
  // Someone on a wrong /auth URL most likely wanted one of these
  actions: [
    { label: "Sign in", href: "/auth/sign-in", variant: "default" },
    { label: "Create an account", href: "/auth/sign-up", variant: "outline" },
  ],
} as const

// 404 inside /auth: any unknown /auth URL lands here (auth/[[...slug]]/page.tsx, which also sets the tab title), framed by the auth layout
export default function AuthNotFound() {
  const { badge, title, description, actions } = AUTH_NOT_FOUND_CONTENT
  return (
    // Borderless card (features/auth/styles.css), like the other auth pages
    <Card className="auth-card">
      <FadeUp>
        <CardHeader className="auth-card-header">
          <Logo className="mx-auto mb-inline" variant="mark" size="lg" />
          <Badge variant="destructive" className="mx-auto font-mono">
            {badge}
          </Badge>
          <CardTitle className="auth-card-title">
            <h1>{title}</h1>
          </CardTitle>
          <CardDescription className="text-balance">{description}</CardDescription>
        </CardHeader>
      </FadeUp>
      <FadeUp step={1}>
        <CardContent className="auth-button-pair">
          {actions.map(({ label, href, variant }) => (
            // cn() resolves the outline variant's border-border over the base border-transparent, as <Button> does
            <Link key={href} href={href} className={cn(buttonVariants({ variant }))}>
              {label}
            </Link>
          ))}
        </CardContent>
      </FadeUp>
    </Card>
  )
}
