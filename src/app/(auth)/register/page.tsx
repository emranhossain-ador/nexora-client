import type { Metadata } from "next"

import { AuthShell } from "@/components/layouts/auth-shell"
import { RegisterForm } from "@/features/auth/components/register-form"

export const metadata: Metadata = { title: "Create account" }

export default function RegisterPage() {
  return (
    <AuthShell title="Create your account" description="Start a free workspace in under a minute. No credit card needed.">
      <RegisterForm />
    </AuthShell>
  )
}
