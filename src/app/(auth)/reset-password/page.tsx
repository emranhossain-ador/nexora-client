import type { Metadata } from "next"

import { AuthShell } from "@/components/layouts/auth-shell"
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form"

export const metadata: Metadata = { title: "Reset password" }

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Choose a new password" description="Pick something strong that you don't use anywhere else.">
      <ResetPasswordForm />
    </AuthShell>
  )
}
