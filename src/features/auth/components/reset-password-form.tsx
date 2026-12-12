"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { CircleCheck, Loader2 } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { routes } from "@/lib/routes"

import { resetSchema, type ResetValues } from "../schemas"
import { PasswordField } from "./password-field"

export function ResetPasswordForm() {
  const [done, setDone] = useState(false)
  const form = useForm<ResetValues>({ resolver: zodResolver(resetSchema), defaultValues: { password: "", confirm: "" } })

  async function onSubmit() {
    await new Promise((r) => setTimeout(r, 900)) // simulated request, no password is changed
    setDone(true)
  }

  if (done) {
    return (
      <div className="grid gap-6 text-center" role="status">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-success-soft text-success-soft-foreground"><CircleCheck className="size-7" aria-hidden /></span>
        <div className="space-y-2"><h2 className="text-section">Password updated</h2><p className="text-body text-muted-foreground">You can now sign in with your new password. (Demo: nothing was changed.)</p></div>
        <Button asChild size="lg"><Link href={routes.login}>Continue to sign in</Link></Button>
      </div>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5" noValidate>
        <PasswordField control={form.control} name="password" label="New password" autoComplete="new-password" showStrength />
        <PasswordField control={form.control} name="confirm" label="Confirm new password" autoComplete="new-password" />
        <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? <><Loader2 className="animate-spin" /> Updating…</> : "Update password"}
        </Button>
      </form>
    </Form>
  )
}
