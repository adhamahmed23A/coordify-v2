'use client'
import { useRouter } from "next/navigation"
import { SubmitHandler, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { LockIcon } from "lucide-react"
import { FieldGroup } from "@/shared/ui/field"
import { Button } from "@/shared/ui/button"
import { resetPasswordSchema, ResetPasswordValues } from "../../schemas/reset-password-schema"
import { AUTH_SCHEMA_RULES } from "../../schemas/auth-rules"
import { AuthFormField } from "../fields/auth-form-field"

const RESET_PASSWORD_FORM_CONTENT = {
  fields: {
    password: {
      label: "New password",
      id: "password",
      type: "password",
      // Tells password managers to suggest and save a new password
      autoComplete: "new-password",
      description: `Use at least ${AUTH_SCHEMA_RULES.password.min} characters.`,
      placeholder: "Enter new password",
      icon: LockIcon,
      align: "inline-start",
    },
    confirmPassword: {
      label: "Confirm new password",
      id: "confirmPassword",
      type: "password",
      autoComplete: "new-password",
      placeholder: "Enter it again",
      icon: LockIcon,
      align: "inline-start",
    },
  },
  buttons: {
    submit: { label: "Reset password" },
  },
  // Where a reset password leads: sign in with it
  next: "/auth/sign-in",
} as const

// Step 3 of the forget-password flow: the new password, typed twice
export function ResetPasswordForm() {
  const router = useRouter()
  const { handleSubmit, control } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  })
  const onSubmit: SubmitHandler<ResetPasswordValues> = ({ password }) => {
    // TODO(api): send the new password to NestJS (the verified reset is tied to this browser)
    console.log({ password })
    router.push(RESET_PASSWORD_FORM_CONTENT.next)
  }
  const { fields, buttons } = RESET_PASSWORD_FORM_CONTENT
  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        {Object.values(fields).map((field) => (
          <AuthFormField key={field.id} control={control} field={field} />
        ))}
        <Button type="submit">{buttons.submit.label}</Button>
      </FieldGroup>
    </form>
  )
}
