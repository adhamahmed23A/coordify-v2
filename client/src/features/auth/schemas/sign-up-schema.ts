import { z } from "zod"

import { AUTH_SCHEMA_MESSAGES as messages, AUTH_SCHEMA_RULES as rules, emailField, newPasswordField } from "./auth-rules"

export const signUpSchema = z.object({
  // Trimmed first, so a name of only spaces counts as empty
  name: z
    .string()
    .trim()
    .min(1, messages.name.required)
    .min(rules.name.min, messages.name.min)
    .max(rules.name.max, messages.name.max),
  email: emailField,
  password: newPasswordField,
})

export type SignUpValues = z.infer<typeof signUpSchema>
