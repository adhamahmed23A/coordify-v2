'use client'
import { SubmitHandler, useForm } from "react-hook-form"
import { signInSchema, SignInValues } from "../../schemas/sign-in-schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { FieldGroup, FieldSeparator } from "@/shared/ui/field"
import { AuthFormField } from "../fields/auth-form-field"
import { Button } from "@/shared/ui/button"
import { LockIcon, MailIcon } from "lucide-react"
import { SocialButtons } from "../buttons/social-buttons"

const SIGN_IN_FORM_CONTENT = {
  // Between the social buttons and the email form
  divider: "or",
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
    password: {
      label: "Password",
      id: "password",
      type: "password",
      // Tells password managers to fill the saved password (sign-up uses 'new-password')
      autoComplete: "current-password",
      placeholder: "Enter password",
      labelLink: { label: "Forgot password?", href: "/auth/forget-password" },
      icon: LockIcon,
      align: "inline-start",
    },
  },
  buttons: {
    submit: {
      label: "Sign in",
    },
  },
} as const

export function SignInForm() {
  const { handleSubmit, control } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })
  const onSubmit: SubmitHandler<SignInValues> = (data) => {
    // Do something with the form values.
    console.log(data)
  }
  const { buttons, fields, divider } = SIGN_IN_FORM_CONTENT
  return (
    // One FieldGroup spaces everything evenly (shadcn login block pattern); the social buttons are type="button"
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        <SocialButtons />
        <FieldSeparator>{divider}</FieldSeparator>
        {Object.values(fields).map((field) => (
          <AuthFormField key={field.id} control={control} field={field} />
        ))}
        {/* Full width: FieldGroup is a column, so it stretches its children */}
        <Button type="submit">{buttons.submit.label}</Button>
      </FieldGroup>
    </form>
  )
}
