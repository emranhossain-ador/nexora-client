"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, Loader2, MailCheck } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { TextField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { routes } from "@/lib/routes"

import { forgotSchema, type ForgotValues } from "../schemas"

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const form = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema), defaultValues: { email: "" } })

  async function onSubmit(v: ForgotValues) {
    await new Promise((r) => setTimeout(r, 900)) // simulated request, no email is sent
    setSentTo(v.email)
  }

  if (sentTo) {
    return (
      <div className="grid gap-6 text-center" role="status">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-success-soft text-success-soft-foreground"><MailCheck className="size-7" aria-hidden /></span>
        <div className="space-y-2">
          <h2 className="text-section">Check your inbox</h2>
          <p className="text-body text-muted-foreground">If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, a password reset link is on its way. In this demo no email is sent.</p>
        </div>
        <div className="grid gap-3">
          <Button asChild size="lg"><Link href={routes.resetPassword}>Continue to reset password (demo)</Link></Button>
          <Button variant="ghost" onClick={() => toast.success("Reset link sent again", { description: "Demo only." })}>Resend email</Button>
          <Button asChild variant="ghost"><Link href={routes.login}><ArrowLeft /> Back to sign in</Link></Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5" noValidate>
          <TextField control={form.control} name="email" label="Email" type="email" placeholder="you@company.com" autoComplete="email" description="We'll email you a link to choose a new password." />
          <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <><Loader2 className="animate-spin" /> Sending…</> : "Send reset link"}
          </Button>
        </form>
      </Form>
      <Button asChild variant="ghost" className="mt-4 w-full"><Link href={routes.login}><ArrowLeft /> Back to sign in</Link></Button>
    </div>
  )
}
