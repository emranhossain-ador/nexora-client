"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { BadgeCheck } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { SelectField, TextField } from "@/components/shared/form-fields"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Form } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CURRENCIES } from "@/features/clients/schemas"
import type { Organization, User } from "@/types/domain"

import { TIMEZONES, organizationSchema, profileSchema, regionalSchema, type OrganizationValues, type ProfileValues, type RegionalValues } from "../schemas"

const demoNote = { description: "Demo data: changes aren't saved after a refresh." }

export function ProfileForm({ user }: { user: User }) {
  const form = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name } })
  const liveName = useWatch({ control: form.control, name: "name" })
  return (
    <Card>
      <CardHeader><CardTitle>Profile</CardTitle><CardDescription>How you appear to teammates across the workspace.</CardDescription></CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => { form.reset(v); toast.success("Profile updated", demoNote) })} noValidate>
          <CardContent className="grid gap-5">
            <div className="flex items-center gap-4">
              <UserAvatar name={liveName || user.name} image={user.image} size="xl" />
              <p className="text-label text-muted-foreground">Your avatar is generated from your initials until photo uploads are available.</p>
            </div>
            <TextField control={form.control} name="name" label="Full name" autoComplete="name" />
            <div className="space-y-2">
              <Label htmlFor="profile-email">Email</Label>
              <div className="flex items-center gap-2">
                <Input id="profile-email" value={user.email} readOnly aria-readonly className="bg-muted/50" />
                {user.emailVerified ? <Badge variant="success" className="shrink-0"><BadgeCheck /> Verified</Badge> : null}
              </div>
              <p className="text-meta text-muted-foreground">Your sign-in email can’t be changed here.</p>
            </div>
          </CardContent>
          <CardFooter className="mt-5 justify-end gap-2 border-t pt-5">
            <Button type="button" variant="ghost" onClick={() => form.reset()} disabled={!form.formState.isDirty}>Reset</Button>
            <Button type="submit" disabled={!form.formState.isDirty}>Save changes</Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  )
}

export function OrganizationForm({ organization, canEdit }: { organization: Organization; canEdit: boolean }) {
  const form = useForm<OrganizationValues>({ resolver: zodResolver(organizationSchema), defaultValues: { name: organization.name, slug: organization.slug, billingEmail: organization.billingEmail ?? "" } })
  return (
    <Card>
      <CardHeader><CardTitle>Organization</CardTitle><CardDescription>Your workspace identity and billing contact.</CardDescription></CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => { form.reset(v); toast.success("Organization updated", demoNote) })} noValidate>
          <fieldset disabled={!canEdit} className="contents">
            <CardContent className="grid gap-5">
              <TextField control={form.control} name="name" label="Workspace name" />
              <TextField control={form.control} name="slug" label="Workspace URL name" description="Lowercase letters, numbers and hyphens." />
              <TextField control={form.control} name="billingEmail" label="Billing email" type="email" description="Invoices and receipts from Nexora are sent here." />
            </CardContent>
          </fieldset>
          <CardFooter className="mt-5 justify-between gap-3 border-t pt-5">
            <p className="text-meta text-muted-foreground">{canEdit ? "" : "Only owners and admins can edit the organization."}</p>
            <Button type="submit" disabled={!canEdit || !form.formState.isDirty}>Save changes</Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  )
}

export function RegionalForm({ organization, canEdit }: { organization: Organization; canEdit: boolean }) {
  const form = useForm<RegionalValues>({ resolver: zodResolver(regionalSchema), defaultValues: { timezone: organization.timezone, defaultCurrency: organization.defaultCurrency } })
  return (
    <Card>
      <CardHeader><CardTitle>Regional settings</CardTitle><CardDescription>Dates are shown in the workspace timezone. New invoices default to the currency below.</CardDescription></CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => { form.reset(v); toast.success("Regional settings updated", demoNote) })} noValidate>
          <fieldset disabled={!canEdit} className="contents">
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <SelectField control={form.control} name="timezone" label="Timezone" options={TIMEZONES.map((t) => ({ value: t, label: t.replace("_", " ") }))} />
              <SelectField control={form.control} name="defaultCurrency" label="Default currency" options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
            </CardContent>
          </fieldset>
          <CardFooter className="mt-5 justify-end border-t pt-5"><Button type="submit" disabled={!canEdit || !form.formState.isDirty}>Save changes</Button></CardFooter>
        </form>
      </Form>
    </Card>
  )
}
