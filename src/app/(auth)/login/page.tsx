import type { Metadata } from "next"

import { AuthShell } from "@/components/layouts/auth-shell"
import { LoginForm } from "@/features/auth/components/login-form"

export const metadata: Metadata = { title: "Sign in" }

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" description="Sign in to your Nexora workspace.">
      <LoginForm />
    </AuthShell>
  )
}
