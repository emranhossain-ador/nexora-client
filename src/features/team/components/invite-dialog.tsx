"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { FormDialog } from "@/components/shared/form-dialog"
import { SelectField, TextField, TextareaField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { MOCK_NOW } from "@/config/mock"
import { mockObjectId } from "@/lib/mock-id"
import { roleDescription, roleLabel } from "@/lib/status"
import type { InvitationView, UserSummary } from "@/types/views"

import { inviteFormSchema, type InviteFormValues } from "../schemas"

export function InviteDialog({ open, onOpenChange, inviter, existingEmails, onInvite }: { open: boolean; onOpenChange: (o: boolean) => void; inviter: UserSummary; existingEmails: string[]; onInvite: (i: InvitationView) => void }) {
  const form = useForm<InviteFormValues>({ resolver: zodResolver(inviteFormSchema), defaultValues: { email: "", role: "employee", note: "" } })
  const role = useWatch({ control: form.control, name: "role" })

  function submit(v: InviteFormValues) {
    const email = v.email.toLowerCase()
    if (existingEmails.includes(email)) {
      form.setError("email", { message: "This person is already a member or has a pending invitation" })
      return
    }
    const now = new Date().toISOString()
    onInvite({
      _id: mockObjectId(),
      organizationId: "",
      email,
      role: v.role,
      status: "pending",
      expiresAt: new Date(MOCK_NOW.getTime() + 7 * 86_400_000).toISOString(),
      inviterId: inviter._id,
      createdAt: now,
      updatedAt: now,
      inviter,
    })
    toast.success(`Invitation sent to ${email}`, { description: "Demo only: no email is actually sent." })
    form.reset()
    onOpenChange(false)
  }

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Invite a team member" description="They'll get a link to join the workspace with the role you choose.">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submit)} className="grid gap-4" noValidate>
          <TextField control={form.control} name="email" label="Email address" type="email" placeholder="colleague@company.com" autoComplete="off" />
          <SelectField control={form.control} name="role" label="Role" description={roleDescription[role]} options={(["admin", "manager", "employee"] as const).map((r) => ({ value: r, label: roleLabel[r] }))} />
          <TextareaField control={form.control} name="note" label="Personal note (optional)" rows={2} placeholder="Welcome aboard!" />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Send invitation</Button>
          </div>
        </form>
      </Form>
    </FormDialog>
  )
}
