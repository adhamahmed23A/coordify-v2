import { z } from "zod"

import { AUTH_SCHEMA_MESSAGES as messages, emailField } from "./auth-rules"

export const signInSchema = z.object({
  email: emailField,
  // Sign-in only checks that a password was typed: the length rules apply when choosing one (sign-up)
  password: z.string().min(1, messages.password.required),
})

export type SignInValues = z.infer<typeof signInSchema>
