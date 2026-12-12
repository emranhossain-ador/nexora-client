"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { FormDialog } from "@/components/shared/form-dialog"
import { SelectField, TextField, TextareaField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { mockObjectId } from "@/lib/mock-id"
import type { ClientView } from "@/types/views"

import { CURRENCIES, clientFormSchema, type ClientFormValues } from "../schemas"

export function ClientFormDialog({
  open,
  onOpenChange,
  defaultCurrency,
  createdBy,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultCurrency: string
  createdBy: string
  onCreate: (client: ClientView) => void
}) {
  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: { name: "", companyName: "", email: "", phone: "", city: "", country: "", currency: defaultCurrency, notes: "" },
  })

  function submit(v: ClientFormValues) {
    const now = new Date().toISOString()
    onCreate({
      _id: mockObjectId(),
      organizationId: "",
      name: v.name,
      companyName: v.companyName || null,
      email: v.email || null,
      phone: v.phone || null,
      address: v.city || v.country ? { line1: "", line2: "", city: v.city, region: "", postalCode: "", country: v.country } : null,
      taxId: null,
      currency: v.currency,
      status: "active",
      notes: v.notes || null,
      deletedAt: null,
      createdBy,
      createdAt: now,
      updatedAt: now,
      projectCount: 0,
      activeProjectCount: 0,
      invoiceCount: 0,
      billedMinor: 0,
      outstandingMinor: 0,
      localOnly: true,
    })
    toast.success(`Client “${v.name}” added`, { description: "Demo data: it isn't saved after a refresh." })
    form.reset()
    onOpenChange(false)
  }

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Add client" description="Store contact details and billing currency for a new client.">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submit)} className="grid gap-4" noValidate>
          <TextField control={form.control} name="name" label="Client name" placeholder="e.g. Brightwave Media" />
          <TextField control={form.control} name="companyName" label="Legal company name" placeholder="Optional" />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField control={form.control} name="email" label="Email" type="email" placeholder="billing@company.com" autoComplete="off" />
            <TextField control={form.control} name="phone" label="Phone" type="tel" placeholder="+1 555 0100" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField control={form.control} name="city" label="City" />
            <TextField control={form.control} name="country" label="Country" />
            <SelectField control={form.control} name="currency" label="Currency" options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
          </div>
          <TextareaField control={form.control} name="notes" label="Notes" placeholder="Billing preferences, key contacts…" />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Add client</Button>
          </div>
        </form>
      </Form>
    </FormDialog>
  )
}
