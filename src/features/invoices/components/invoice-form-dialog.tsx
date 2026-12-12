"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Plus, Trash2 } from "lucide-react"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { FormDialog } from "@/components/shared/form-dialog"
import { SelectField, TextField, TextareaField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { MOCK_NOW } from "@/config/mock"
import { CURRENCIES } from "@/features/clients/schemas"
import { formatMinor } from "@/lib/money"
import { mockObjectId } from "@/lib/mock-id"
import type { InvoiceFormOptions } from "@/services/invoices"
import type { InvoiceView } from "@/types/views"

import { invoiceFromForm, nextInvoiceNumber } from "../calc"
import { invoiceFormSchema, type InvoiceFormValues } from "../schemas"

const DAY = 86_400_000
const isoDay = (offsetDays: number) => new Date(MOCK_NOW.getTime() + offsetDays * DAY).toISOString().slice(0, 10)

function Totals({ control }: { control: ReturnType<typeof useForm<InvoiceFormValues>>["control"] }) {
  const values = useWatch({ control })
  const currency = values.currency ?? "USD"
  const lineItems = (values.lineItems ?? []).map((i) => ({ description: i?.description ?? "", quantity: i?.quantity ?? "", unitAmount: i?.unitAmount ?? "" }))
  const t = invoiceFromForm({ lineItems, discount: values.discount ?? "", taxRate: values.taxRate ?? "", currency })
  const row = (label: string, value: string, strong = false) => (
    <div className={strong ? "flex justify-between border-t pt-2 text-body font-semibold" : "flex justify-between text-label text-muted-foreground"}>
      <dt>{label}</dt>
      <dd className="tabular">{value}</dd>
    </div>
  )
  return (
    <dl className="ml-auto grid w-full max-w-xs gap-1.5 rounded-lg bg-muted/50 p-3" aria-label="Invoice totals preview">
      {row("Subtotal", formatMinor(t.grossMinor, currency))}
      {t.discountMinor > 0 ? row("Discount", `−${formatMinor(t.discountMinor, currency)}`) : null}
      {row(`Tax (${(t.taxRateBasisPoints / 100).toString()}%)`, formatMinor(t.taxMinor, currency))}
      {row("Total", formatMinor(t.totalMinor, currency), true)}
      <p className="pt-1 text-meta text-muted-foreground">Preview only. Final totals are calculated when the invoice is saved.</p>
    </dl>
  )
}

export function InvoiceFormDialog({
  open,
  onOpenChange,
  options,
  existingNumbers,
  onCreate,
  clientLookup,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  options: InvoiceFormOptions
  existingNumbers: (string | null)[]
  onCreate: (invoice: InvoiceView) => void
  clientLookup: Record<string, InvoiceView["client"]>
}) {
  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      clientId: "",
      projectId: "none",
      currency: options.defaultCurrency,
      issueDate: isoDay(0),
      dueDate: isoDay(30),
      lineItems: [{ description: "", quantity: "1", unitAmount: "" }],
      discount: "",
      taxRate: "",
      notes: "",
    },
  })
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "lineItems" })
  const clientId = useWatch({ control: form.control, name: "clientId" })
  const projectOptions = options.projects.filter((p) => !clientId || p.clientId === clientId)

  function submit(values: InvoiceFormValues, send: boolean) {
    const calc = invoiceFromForm(values)
    const client = clientLookup[values.clientId]
    const project = options.projects.find((p) => p._id === values.projectId)
    const now = new Date().toISOString()
    onCreate({
      _id: mockObjectId(),
      organizationId: "",
      number: send ? nextInvoiceNumber(existingNumbers) : null,
      clientId: values.clientId,
      projectId: project?._id ?? null,
      status: send ? "sent" : "draft",
      currency: values.currency,
      lineItems: calc.lineItems,
      discountMinor: calc.discountMinor,
      taxRateBasisPoints: calc.taxRateBasisPoints,
      subtotalMinor: calc.subtotalMinor,
      taxMinor: calc.taxMinor,
      totalMinor: calc.totalMinor,
      paidAmountMinor: 0,
      payments: [],
      issueDate: `${values.issueDate}T12:00:00.000Z`,
      dueDate: `${values.dueDate}T12:00:00.000Z`,
      sentAt: send ? now : null,
      viewedAt: null,
      paidAt: null,
      voidedAt: null,
      notes: values.notes || null,
      terms: null,
      createdBy: "",
      createdAt: now,
      updatedAt: now,
      client,
      project: project ? { _id: project._id, name: project.name, slug: project.slug } : null,
      balanceMinor: send ? calc.totalMinor : 0,
      isPartiallyPaid: false,
      localOnly: true,
    })
    toast.success(send ? "Invoice created and sent" : "Draft saved", { description: "Demo data: it isn't saved after a refresh." })
    form.reset()
    onOpenChange(false)
  }

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Create invoice" description="Add line items and preview the total before saving." className="sm:max-w-2xl">
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => submit(v, true))} className="grid gap-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              control={form.control}
              name="clientId"
              label="Client"
              placeholder="Choose a client"
              options={options.clients.map((c) => ({ value: c._id, label: c.name }))}
            />
            <SelectField control={form.control} name="projectId" label="Project (optional)" options={[{ value: "none", label: "No project" }, ...projectOptions.map((p) => ({ value: p._id, label: p.name }))]} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField control={form.control} name="issueDate" label="Issue date" type="date" />
            <TextField control={form.control} name="dueDate" label="Due date" type="date" />
            <SelectField control={form.control} name="currency" label="Currency" options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
          </div>

          <fieldset className="grid gap-3">
            <legend className="mb-1 text-label font-medium">Line items</legend>
            {fields.map((f, i) => (
              <div key={f.id} className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-2 rounded-lg border p-3 sm:grid-cols-[1fr_5rem_8rem_auto] sm:items-start sm:border-0 sm:p-0">
                <FormField control={form.control} name={`lineItems.${i}.description`} render={({ field }) => (
                  <FormItem className="col-span-2 sm:col-span-1"><FormControl><Input {...field} aria-label={`Item ${i + 1} description`} placeholder="Description" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name={`lineItems.${i}.quantity`} render={({ field }) => (
                  <FormItem><FormControl><Input {...field} inputMode="decimal" aria-label={`Item ${i + 1} quantity`} placeholder="Qty" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name={`lineItems.${i}.unitAmount`} render={({ field }) => (
                  <FormItem><FormControl><Input {...field} inputMode="decimal" aria-label={`Item ${i + 1} unit price`} placeholder="Unit price" /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="button" variant="ghost" size="icon" onClick={() => remove(i)} disabled={fields.length === 1} aria-label={`Remove item ${i + 1}`} className="col-start-2 row-start-1 sm:col-start-auto sm:row-start-auto"><Trash2 /></Button>
              </div>
            ))}
            {form.formState.errors.lineItems?.root?.message ? <p className="text-label text-destructive">{form.formState.errors.lineItems.root.message}</p> : null}
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => append({ description: "", quantity: "1", unitAmount: "" })}><Plus /> Add line item</Button>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField control={form.control} name="discount" label="Discount (amount)" placeholder="0.00" />
            <TextField control={form.control} name="taxRate" label="Tax rate (%)" placeholder="0" />
          </div>
          <TextareaField control={form.control} name="notes" label="Notes" rows={2} placeholder="Payment instructions, thank-you note…" />
          <Totals control={form.control} />

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="button" variant="outline" onClick={form.handleSubmit((v) => submit(v, false))}>Save as draft</Button>
            <Button type="submit">Create &amp; send</Button>
          </div>
        </form>
      </Form>
    </FormDialog>
  )
}
