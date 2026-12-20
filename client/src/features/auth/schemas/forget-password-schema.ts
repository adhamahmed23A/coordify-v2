import { z } from "zod"

import { AUTH_SCHEMA_MESSAGES as messages, AUTH_SCHEMA_RULES as rules, emailField } from "./auth-rules"

/* Step 1: the account's email, where the reset code is sent */
export const forgetPasswordEmailSchema = z.object({
  email: emailField,
})

export type ForgetPasswordEmailValues = z.infer<typeof forgetPasswordEmailSchema>

/* Step 2: the emailed code. Required → length → digits, so an empty field shows only "Enter the code…" */
export const verifyCodeSchema = z.object({
  code: z
    .string()
    .min(1, messages.code.required)
    .length(rules.code.length, messages.code.length)
    .regex(/^\d+$/, messages.code.digits),
})

export type VerifyCodeValues = z.infer<typeof verifyCodeSchema>
