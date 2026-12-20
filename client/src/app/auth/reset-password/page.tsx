import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import { ResetPasswordForm } from "@/features/auth"
import { canResetPassword } from "@/features/auth/server/password-reset"
import { FadeUp } from "@/shared/components/animations/fade-up"
import { Logo } from "@/shared/icons/logo"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card"

const RESET_PASSWORD_CONTENT = {
  metaTitle: "Reset password · Coordify",
  title: "Set a new password",
  footer: {
    prompt: "Remember your password?",
    link: { label: "Sign in", href: "/auth/sign-in" },
  },
  // Without a verified code, start the flow over
  fallback: "/auth/forget-password",
} as const

export const metadata: Metadata = {
  title: RESET_PASSWORD_CONTENT.metaTitle,
}

// Step 3 of resetting a password. Only after a verified code (steps 1 and 2, /auth/forget-password)
const ResetPassword = async () => {
  const { title, footer, fallback } = RESET_PASSWORD_CONTENT
  if (!(await canResetPassword())) redirect(fallback)

  return (
    // Borderless card (features/auth/styles.css), like sign-in and sign-up
    <Card className="auth-card">
      <FadeUp>
        <CardHeader className="auth-card-header">
          <Logo className="mx-auto mb-inline" variant="mark" size="lg" />
          <CardTitle className="auth-card-title">
            <h1>{title}</h1>
          </CardTitle>
        </CardHeader>
      </FadeUp>
      <FadeUp step={1}>
        <CardContent>
          <ResetPasswordForm />
        </CardContent>
      </FadeUp>
      <FadeUp step={2}>
        <CardFooter className="auth-card-footer">
          {footer.prompt}
          <Link href={footer.link.href} className="auth-switch-link">
            {footer.link.label}
          </Link>
        </CardFooter>
      </FadeUp>
    </Card>
  )
}

export default ResetPassword
