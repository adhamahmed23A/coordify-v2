import type { Metadata } from "next"

import { ForgetPasswordFlow } from "@/features/auth"

export const metadata: Metadata = {
  title: "Forgot password · Coordify",
}

// Steps 1 (email) and 2 (code) of resetting a password; the flow switches between them with state
const ForgetPassword = () => {
  return <ForgetPasswordFlow />
}

export default ForgetPassword
