/**
 * Whether this browser may set a new password: it verified a reset code in
 * the forget-password flow (steps 1 and 2). /auth/reset-password asks before
 * rendering, and sends everyone else back to step 1.
 *
 * TODO(api): ask NestJS once its auth module exists (forwarding the session
 * cookie). Until then every visit is allowed, so the page can be built and tried.
 */
export async function canResetPassword(): Promise<boolean> {
  return true
}
