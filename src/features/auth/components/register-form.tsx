"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { TextField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { routes } from "@/lib/routes"

import { registerSchema, type RegisterValues } from "../schemas"
import { PasswordField } from "./password-field"
import { OrDivider, SocialButtons } from "./social-buttons"

export function RegisterForm() {
  const router = useRouter()
  const form = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { name: "", email: "", password: "", terms: false } })

  async function onSubmit() {
    await new Promise((r) => setTimeout(r, 1000)) // simulated request, no account is created
    toast.success("Account created", { description: "Demo mode: nothing was stored. Taking you to the dashboard." })
    router.push(routes.overview)
  }

  return (
    <div>
      <SocialButtons />
      <OrDivider>or sign up with email</OrDivider>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5" noValidate>
          <TextField control={form.control} name="name" label="Full name" placeholder="Amelia Hart" autoComplete="name" />
          <TextField control={form.control} name="email" label="Work email" type="email" placeholder="you@company.com" autoComplete="email" />
          <PasswordField control={form.control} name="password" label="Password" autoComplete="new-password" showStrength />
          <FormField control={form.control} name="terms" render={({ field }) => (
            <FormItem className="space-y-2">
              <div className="flex items-start gap-2.5">
                <FormControl><Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} className="mt-0.5" /></FormControl>
                <FormLabel className="font-normal leading-snug">I agree to the <span className="font-medium text-foreground">Terms of Service</span> and <span className="font-medium text-foreground">Privacy Policy</span>.</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )} />
          <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <><Loader2 className="animate-spin" /> Creating account…</> : "Create account"}
          </Button>
        </form>
      </Form>
      <p className="mt-6 text-center text-label text-muted-foreground">Already have an account? <Link href={routes.login} className="font-medium text-primary hover:underline">Sign in</Link></p>
    </div>
  )
}
