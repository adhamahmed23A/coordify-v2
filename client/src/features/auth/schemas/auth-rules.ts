import { z } from "zod"

/**
 * Validation rules shared by the auth form schemas (sign-in, sign-up,
 * forget-password, reset-password). The limits match Better Auth's defaults on the NestJS
 * side, so the form rejects what the server would, before any request.
 * Passwords are checked by length only (owner, 2026-12-12), as Better Auth does.
 */
export const AUTH_SCHEMA_RULES = {
  name: { min: 2, max: 64 },
  email: { max: 254 }, // longest valid email address (RFC 5321)
  password: { min: 8, max: 128 }, // Better Auth's minPasswordLength / maxPasswordLength defaults
  code: { length: 6 }, // the emailed password-reset code (Better Auth emailOTP's default length)
} as const

/* Error text shown under each field (A23: everything a user reads lives in one object) */
export const AUTH_SCHEMA_MESSAGES = {
  name: {
    required: "Enter your name.",
    min: `Your name needs at least ${AUTH_SCHEMA_RULES.name.min} characters.`,
    max: `Your name can't be longer than ${AUTH_SCHEMA_RULES.name.max} characters.`,
  },
  email: {
    required: "Enter your email address.",
    invalid: "Enter a valid email address, like name@example.com.",
    max: `Your email can't be longer than ${AUTH_SCHEMA_RULES.email.max} characters.`,
  },
  password: {
    required: "Enter your password.",
    min: `Use at least ${AUTH_SCHEMA_RULES.password.min} characters.`,
    max: `Use at most ${AUTH_SCHEMA_RULES.password.max} characters.`,
  },
  confirmPassword: {
    required: "Enter your new password again.",
    mismatch: "The passwords don't match.",
  },
  code: {
    required: "Enter the code from the email.",
    length: `Enter all ${AUTH_SCHEMA_RULES.code.length} digits.`,
    digits: "The code is digits only.",
  },
} as const

/**
 * The email field, the same on sign-in and sign-up. It trims pasted or
 * autofilled spaces, then checks: required → length → format. The format check
 * runs in a pipe, so an empty field shows only "Enter your email address."
 */
export const emailField = z
  .string()
  .trim()
  .min(1, AUTH_SCHEMA_MESSAGES.email.required)
  .max(AUTH_SCHEMA_RULES.email.max, AUTH_SCHEMA_MESSAGES.email.max)
  .pipe(z.email(AUTH_SCHEMA_MESSAGES.email.invalid))

/**
 * A password the user is choosing (sign-up, reset-password): required, then
 * the length rules. Signing in only checks that a password was typed.
 */
export const newPasswordField = z
  .string()
  .min(1, AUTH_SCHEMA_MESSAGES.password.required)
  .min(AUTH_SCHEMA_RULES.password.min, AUTH_SCHEMA_MESSAGES.password.min)
  .max(AUTH_SCHEMA_RULES.password.max, AUTH_SCHEMA_MESSAGES.password.max)
