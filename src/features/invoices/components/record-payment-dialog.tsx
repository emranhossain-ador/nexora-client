"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { FormDialog } from "@/components/shared/form-dialog"
import { SelectField, TextField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { MOCK_NOW } from "@/config/mock"
import { formatMinor, minorToMajorString, parseMajorToMinor } from "@/lib/money"
import { mockObjectId } from "@/lib/mock-id"
import { PAYMENT_METHODS, type InvoicePayment } from "@/types/domain"

import { paymentFormSchema, type PaymentFormValues } from "../schemas"

const methodLabel: Record<(typeof PAYMENT_METHODS)[number], string> = { bank_transfer: "Bank transfer", card: "Card", cash: "Cash", check: "Check", other: "Other" }

export function RecordPaymentDialog({ open, onOpenChange, balanceMinor, currency, onRecord }: { open: boolean; onOpenChange: (o: boolean) => void; balanceMinor: number; currency: string; onRecord: (p: InvoicePayment) => void }) {
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: { amount: minorToMajorString(balanceMinor, currency), method: "bank_transfer", paidAt: MOCK_NOW.toISOString().slice(0, 10), reference: "" },
  })

  function submit(v: PaymentFormValues) {
    const amountMinor = parseMajorToMinor(v.amount, currency)
    if (amountMinor === null || amountMinor <= 0) return form.setError("amount", { message: "Enter a valid amount" })
    if (amountMinor > balanceMinor) return form.setError("amount", { message: `That's more than the ${formatMinor(balanceMinor, currency)} balance` })
    const now = new Date().toISOString()
    onRecord({ id: mockObjectId(), amountMinor, paidAt: `${v.paidAt}T12:00:00.000Z`, method: v.method, reference: v.reference || undefined, createdAt: now })
    toast.success(`Payment of ${formatMinor(amountMinor, currency)} recorded`, { description: "Demo data: it isn't saved after a refresh." })
    onOpenChange(false)
  }

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Record a payment" description={`Balance due: ${formatMinor(balanceMinor, currency)}`}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submit)} className="grid gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField control={form.control} name="amount" label={`Amount (${currency})`} />
            <TextField control={form.control} name="paidAt" label="Payment date" type="date" />
          </div>
          <SelectField control={form.control} name="method" label="Method" options={PAYMENT_METHODS.map((m) => ({ value: m, label: methodLabel[m] }))} />
          <TextField control={form.control} name="reference" label="Reference (optional)" placeholder="e.g. ACH-20261209" />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Record payment</Button>
          </div>
        </form>
      </Form>
    </FormDialog>
  )
}
