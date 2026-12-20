'use client'
import { SubmitHandler, useForm } from "react-hook-form"
import { signUpSchema, SignUpValues } from "../../schemas/sign-up-schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { FieldGroup, FieldSeparator } from "@/shared/ui/field"
import { AuthFormField } from "../fields/auth-form-field"
import { Button } from "@/shared/ui/button"
import { LockIcon, MailIcon, UserIcon } from "lucide-react"
import { AUTH_SCHEMA_RULES } from "../../schemas/auth-rules"
import { SocialButtons } from "../buttons/social-buttons"

const SIGN_UP_FORM_CONTENT = {
  // Between the social buttons and the email form
  divider: "or",
  fields: {
    name: {
      label: "Name",
      id: "name",
      type: "text",
      autoComplete: "name",
      description: "This is how your teammates will see you.",
      placeholder: "Ada Lovelace",
      icon: UserIcon,
      align: "inline-start",
    },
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
      // Tells password managers to suggest and save a new password
      autoComplete: "new-password",
      description: `Use at least ${AUTH_SCHEMA_RULES.password.min} characters.`,
      placeholder: "Enter password",
      icon: LockIcon,
      align: "inline-start",
    },
  },
  buttons: {
    submit: {
      label: "Create account",
    },
  },
} as const

export function SignUpForm() {
  const { handleSubmit, control } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: "",
      name: "",
      password: "",
    },
  })
  const onSubmit: SubmitHandler<SignUpValues> = (data) => {
    // Do something with the form values.
    console.log(data)
  }
  const { buttons, fields, divider } = SIGN_UP_FORM_CONTENT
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
