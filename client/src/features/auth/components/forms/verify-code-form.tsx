'use client'
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Controller, SubmitHandler, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/shared/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/shared/ui/input-otp"
import { Button } from "@/shared/ui/button"
import { verifyCodeSchema, VerifyCodeValues } from "../../schemas/forget-password-schema"
import { AUTH_SCHEMA_RULES } from "../../schemas/auth-rules"

/* Seconds before another code can be requested */
const RESEND_COOLDOWN = 30

const VERIFY_CODE_FORM_CONTENT = {
  code: {
    id: "code",
    label: "Verification code",
  },
  resend: {
    prompt: "Didn't get the code?",
    label: "Resend code",
    waiting: (seconds: number) => `Resend in 0:${String(seconds).padStart(2, "0")}`,
  },
  changeEmail: "Use a different email",
  buttons: {
    submit: { label: "Verify code" },
  },
  // Where a verified code leads: step 3
  next: "/auth/reset-password",
} as const

type VerifyCodeFormProps = {
  email: string
  // Back to step 1, with the email kept
  onChangeEmail: () => void
}

// Step 2 of the forget-password flow: the code emailed in step 1. A full code submits by itself
export function VerifyCodeForm({ email, onChangeEmail }: VerifyCodeFormProps) {
  const router = useRouter()
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN)
  const { handleSubmit, control } = useForm<VerifyCodeValues>({
    resolver: zodResolver(verifyCodeSchema),
    defaultValues: { code: "" },
  })

  // The resend countdown: one tick a second until it reaches 0
  useEffect(() => {
    if (secondsLeft <= 0) return
    const tick = window.setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(tick)
  }, [secondsLeft])

  const onSubmit: SubmitHandler<VerifyCodeValues> = ({ code }) => {
    // TODO(api): verify the code with NestJS; on success it marks this browser as allowed to reset
    console.log({ email, code })
    router.push(VERIFY_CODE_FORM_CONTENT.next)
  }
  const onResend = () => {
    // TODO(api): ask NestJS to email a new code
    console.log({ resend: email })
    setSecondsLeft(RESEND_COOLDOWN)
  }

  const { code, resend, changeEmail, buttons } = VERIFY_CODE_FORM_CONTENT
  const errorId = `${code.id}-error`
  const slots = Array.from({ length: AUTH_SCHEMA_RULES.code.length }, (_, index) => index)

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="code"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={code.id}>{code.label}</FieldLabel>
              <InputOTP
                {...field}
                id={code.id}
                maxLength={AUTH_SCHEMA_RULES.code.length}
                pattern={REGEXP_ONLY_DIGITS}
                inputMode="numeric"
                // Lets phones offer the code from the email or SMS
                autoComplete="one-time-code"
                // The user just arrived from step 1: the code is the only thing to do here
                autoFocus
                onComplete={() => handleSubmit(onSubmit)()}
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? errorId : undefined}
                containerClassName="w-full"
              >
                <InputOTPGroup className="w-full">
                  {slots.map((index) => (
                    <InputOTPSlot key={index} index={index} aria-invalid={fieldState.invalid} className="h-10 flex-1 text-base" />
                  ))}
                </InputOTPGroup>
              </InputOTP>
              {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Button type="submit">{buttons.submit.label}</Button>
        <div className="flex flex-col items-center gap-inline text-muted-foreground">
          <p className="flex flex-wrap items-center justify-center gap-icon">
            {resend.prompt}
            <Button type="button" variant="link" className="h-auto p-0" disabled={secondsLeft > 0} onClick={onResend}>
              {secondsLeft > 0 ? resend.waiting(secondsLeft) : resend.label}
            </Button>
          </p>
          <Button type="button" variant="link" className="h-auto p-0" onClick={onChangeEmail}>
            {changeEmail}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
