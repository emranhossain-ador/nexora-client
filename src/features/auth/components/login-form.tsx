"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, TriangleAlert } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { TextField } from "@/components/shared/form-fields"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { routes } from "@/lib/routes"

import { loginSchema, type LoginValues } from "../schemas"
import { PasswordField } from "./password-field"
import { OrDivider, SocialButtons } from "./social-buttons"

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "", remember: true } })

  async function onSubmit(values: LoginValues) {
    setError(null)
    await new Promise((r) => setTimeout(r, 900)) // simulated request, no real authentication
    if (values.email.toLowerCase() === "fail@nexora.test") {
      setError("The email or password you entered is incorrect. Check them and try again.")
      return
    }
    toast.success("Welcome back", { description: "Demo mode: no real sign-in took place." })
    router.push(routes.overview)
  }

  return (
    <div>
      <SocialButtons />
      <OrDivider>or continue with email</OrDivider>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5" noValidate>
          {error ? (
            <Alert variant="destructive" role="alert"><TriangleAlert /><AlertTitle>Couldn’t sign you in</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>
          ) : null}
          <TextField control={form.control} name="email" label="Email" type="email" placeholder="you@company.com" autoComplete="email" />
          <PasswordField control={form.control} name="password" label="Password" autoComplete="current-password" action={<Link href={routes.forgotPassword} className="text-label text-primary hover:underline">Forgot password?</Link>} />
          <FormField control={form.control} name="remember" render={({ field }) => (
            <FormItem className="flex items-center gap-2.5 space-y-0">
              <FormControl><Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} /></FormControl>
              <FormLabel className="font-normal">Keep me signed in on this device</FormLabel>
            </FormItem>
          )} />
          <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <><Loader2 className="animate-spin" /> Signing in…</> : "Sign in"}
          </Button>
          <p className="text-center text-meta text-muted-foreground">Demo: any valid email and password works. Use <code className="rounded bg-muted px-1 py-0.5 font-mono">fail@nexora.test</code> to preview the error state.</p>
        </form>
      </Form>
      <p className="mt-6 text-center text-label text-muted-foreground">New to Nexora? <Link href={routes.register} className="font-medium text-primary hover:underline">Create an account</Link></p>
    </div>
  )
}
