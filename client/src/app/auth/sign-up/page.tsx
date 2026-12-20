import type { Metadata } from "next"
import Link from "next/link"

import { SignUpForm } from "@/features/auth"
import { FadeUp } from "@/shared/components/animations/fade-up"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card"
import { Logo } from "@/shared/icons/logo"

const SIGN_UP_CONTENT = {
  metaTitle: "Sign up · Coordify",
  title: "Create your account",
  footer: {
    prompt: "Already have an account?",
    link: { label: "Sign in", href: "/auth/sign-in" },
  },
} as const

export const metadata: Metadata = {
  title: SIGN_UP_CONTENT.metaTitle,
}

const SignUp = () => {
  const { title, footer } = SIGN_UP_CONTENT
  return (
    // Borderless card (features/auth/styles.css). Enters after the logo (step 0)
    <Card className="auth-card">
      
          <FadeUp >
        <CardHeader className="auth-card-header">
            <Logo className="mb-inline mx-auto" variant="mark" size="lg" />
          <CardTitle className="auth-card-title">
            <h1>{title}</h1>
          </CardTitle>
        </CardHeader>
          </FadeUp>
      <FadeUp step={1}>
        <CardContent>
          <SignUpForm />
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

export default SignUp
