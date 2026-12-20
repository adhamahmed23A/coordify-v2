'use client'
import { SubmitHandler, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { MailIcon } from "lucide-react"
import { FieldGroup } from "@/shared/ui/field"
import { Button } from "@/shared/ui/button"
import { forgetPasswordEmailSchema, ForgetPasswordEmailValues } from "../../schemas/forget-password-schema"
import { AuthFormField } from "../fields/auth-form-field"

const FORGET_PASSWORD_EMAIL_FORM_CONTENT = {
  fields: {
    email: {
      label: "Email",
      id: "email",
      type: "email",
      autoComplete: "email",
      placeholder: "name@example.com",
      icon: MailIcon,
      align: "inline-start",
    },
  },
  buttons: {
    submit: { label: "Send code" },
  },
} as const

type ForgetPasswordEmailFormProps = {
  // Kept when the user comes back from the code step to change it
  defaultEmail: string
  onSent: (email: string) => void
}

// Step 1 of the forget-password flow: the account's email, where the reset code goes
export function ForgetPasswordEmailForm({ defaultEmail, onSent }: ForgetPasswordEmailFormProps) {
  const { handleSubmit, control } = useForm<ForgetPasswordEmailValues>({
    resolver: zodResolver(forgetPasswordEmailSchema),
    defaultValues: { email: defaultEmail },
  })
  const onSubmit: SubmitHandler<ForgetPasswordEmailValues> = ({ email }) => {
    // TODO(api): ask NestJS to email a reset code. Show the same next step whether or not the account exists
    console.log({ email })
    onSent(email)
  }
  const { fields, buttons } = FORGET_PASSWORD_EMAIL_FORM_CONTENT
  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        <AuthFormField control={control} field={fields.email} />
        <Button type="submit">{buttons.submit.label}</Button>
      </FieldGroup>
    </form>
  )
}
