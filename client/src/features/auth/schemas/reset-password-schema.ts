import { z } from "zod"

import { AUTH_SCHEMA_MESSAGES as messages, newPasswordField } from "./auth-rules"

/* Step 3: the new password, typed twice. The mismatch error shows under the confirmation */
export const resetPasswordSchema = z
  .object({
    password: newPasswordField,
    confirmPassword: z.string().min(1, messages.confirmPassword.required),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: messages.confirmPassword.mismatch,
    path: ["confirmPassword"],
  })

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
