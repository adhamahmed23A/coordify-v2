'use client'
import { useState } from "react"
import Link from "next/link"
import { FadeUp } from "@/shared/components/animations/fade-up"
import { Logo } from "@/shared/icons/logo"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card"
import { AUTH_SCHEMA_RULES } from "../../schemas/auth-rules"
import { ForgetPasswordEmailForm } from "./forget-password-email-form"
import { VerifyCodeForm } from "./verify-code-form"

const FORGET_PASSWORD_FLOW_CONTENT = {
  steps: {
    email: {
      title: "Forgot your password?",
      description: `Enter your account's email and we'll send you a ${AUTH_SCHEMA_RULES.code.length}-digit code to reset it.`,
    },
    code: {
      title: "Check your email",
      description: (email: string) => `We sent a ${AUTH_SCHEMA_RULES.code.length}-digit code to ${email}.`,
    },
  },
  footer: {
    prompt: "Remember your password?",
    link: { label: "Sign in", href: "/auth/sign-in" },
  },
} as const

type Step = "email" | "code"

/**
 * Steps 1 and 2 of resetting a password, on one page: the email, then the
 * emailed code. React state switches between them (no route change), and the
 * header and form fade in again on each switch. Step 3 is /auth/reset-password.
 */
export function ForgetPasswordFlow() {
  const [step, setStep] = useState<Step>("email")
  const [email, setEmail] = useState("")
  const { steps, footer } = FORGET_PASSWORD_FLOW_CONTENT

  const onSent = (sentTo: string) => {
    setEmail(sentTo)
    setStep("code")
  }

  return (
    // Borderless card (features/auth/styles.css), like sign-in and sign-up
    <Card className="auth-card">
      {/* key: a new step mounts fresh, so it plays the entrance again */}
      <FadeUp key={`${step}-header`}>
        <CardHeader className="auth-card-header">
          <Logo className="mx-auto mb-inline" variant="mark" size="lg" />
          <CardTitle className="auth-card-title">
            <h1>{steps[step].title}</h1>
          </CardTitle>
          <CardDescription className="text-balance">
            {step === "email" ? steps.email.description : steps.code.description(email)}
          </CardDescription>
        </CardHeader>
      </FadeUp>
      <FadeUp key={`${step}-form`} step={1}>
        <CardContent>
          {step === "email" ? (
            <ForgetPasswordEmailForm defaultEmail={email} onSent={onSent} />
          ) : (
            <VerifyCodeForm email={email} onChangeEmail={() => setStep("email")} />
          )}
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
