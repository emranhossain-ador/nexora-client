"use client"

import { ArrowLeft, Ban, CircleDollarSign, Lock, MoreHorizontal, Printer, Send } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { LogoMark } from "@/components/shared/logo"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { InvoiceStatusBadge } from "@/components/shared/status-badges"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MOCK_NOW_ISO } from "@/config/mock"
import { formatDate } from "@/lib/dates"
import { basisPointsToPercent, formatMinor } from "@/lib/money"
import { routes } from "@/lib/routes"
import { cn } from "@/lib/utils"
import type { InvoiceDetail } from "@/services/invoices"
import type { InvoicePayment, InvoiceStatus } from "@/types/domain"
import type { InvoiceView } from "@/types/views"

import { nextInvoiceNumber } from "../calc"
import { RecordPaymentDialog } from "./record-payment-dialog"

const methodLabel: Record<string, string> = { bank_transfer: "Bank transfer", card: "Card", cash: "Cash", check: "Check", other: "Other" }

export function InvoiceDetailView({ detail }: { detail: InvoiceDetail }) {
  const { client, organization } = detail
  const [invoice, setInvoice] = useState<InvoiceView>(detail.invoice)
  const [payOpen, setPayOpen] = useState(false)
  const [voidOpen, setVoidOpen] = useState(false)

  const isDraft = invoice.status === "draft"
  const isClosed = invoice.status === "paid" || invoice.status === "void"
  const balance = invoice.status === "void" || isDraft ? 0 : invoice.totalMinor - invoice.paidAmountMinor
  const address = client.address ? [client.address.line1, [client.address.city, client.address.postalCode].filter(Boolean).join(" "), client.address.country].filter(Boolean) : []

  function send() {
    setInvoice((i) => ({ ...i, status: "sent", number: i.number ?? nextInvoiceNumber([]), sentAt: MOCK_NOW_ISO, issueDate: i.issueDate ?? MOCK_NOW_ISO, balanceMinor: i.totalMinor }))
    toast.success("Invoice sent to client", { description: "Demo only: no email is actually sent." })
  }

  function record(p: InvoicePayment) {
    setInvoice((i) => {
      const paid = i.paidAmountMinor + p.amountMinor
      const full = paid >= i.totalMinor
      const status: InvoiceStatus = full ? "paid" : i.status
      return { ...i, payments: [...i.payments, p], paidAmountMinor: paid, status, paidAt: full ? p.paidAt : i.paidAt, balanceMinor: i.totalMinor - paid, isPartiallyPaid: !full && paid > 0 }
    })
  }

  function voidInvoice() {
    setInvoice((i) => ({ ...i, status: "void", voidedAt: MOCK_NOW_ISO, balanceMinor: 0, isPartiallyPaid: false }))
    toast.success("Invoice voided", { description: "Invoices are voided, never deleted, so the record is kept." })
  }

  return (
    <PageContainer size="narrow">
      <div data-print-hidden className="space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground"><Link href={routes.invoices}><ArrowLeft /> All invoices</Link></Button>
        <PageHeader
          eyebrow={<InvoiceStatusBadge status={invoice.status} partial={invoice.isPartiallyPaid} />}
          title={invoice.number ?? "Draft invoice"}
          description={`${client.name}${invoice.project ? ` · ${invoice.project.name}` : ""}`}
          actions={
            <>
              {isDraft ? <Button onClick={send}><Send /> Send invoice</Button> : null}
              {!isDraft && !isClosed ? <Button onClick={() => setPayOpen(true)}><CircleDollarSign /> Record payment</Button> : null}
              <Button variant="outline" onClick={() => window.print()}><Printer /> Print / Save as PDF</Button>
              {!isClosed ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="outline" size="icon" aria-label="More invoice actions"><MoreHorizontal /></Button></DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem variant="destructive" onSelect={() => setVoidOpen(true)}><Ban /> Void invoice</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </>
          }
        />
        {!isDraft ? (
          <p className="flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2.5 text-label text-muted-foreground"><Lock className="mt-0.5 size-4 shrink-0" aria-hidden />Sent invoices are locked so figures can’t change after the client has seen them. To correct one, void it and issue a new invoice.</p>
        ) : null}
      </div>

      <article aria-label={`Invoice ${invoice.number ?? "draft"}`} className="rounded-xl border bg-card p-5 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-col-reverse gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5"><LogoMark /><span className="text-section">{organization.name}</span></div>
            <p className="text-label text-muted-foreground">{organization.billingEmail}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-headline text-[1.75rem] tracking-tight">INVOICE</p>
            <p className="tabular text-label text-muted-foreground">{invoice.number ?? "Draft: number assigned when sent"}</p>
          </div>
        </header>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <div>
            <h2 className="mb-1.5 text-meta font-medium tracking-wide text-muted-foreground uppercase">Bill to</h2>
            <p className="text-label font-medium">{client.name}</p>
            {client.companyName && client.companyName !== client.name ? <p className="text-label text-muted-foreground">{client.companyName}</p> : null}
            {address.map((line) => <p key={line} className="text-label text-muted-foreground">{line}</p>)}
            {client.email ? <p className="text-label text-muted-foreground">{client.email}</p> : null}
          </div>
          <dl className="grid content-start gap-3 text-label sm:col-span-2 sm:grid-cols-3">
            <div><dt className="text-meta text-muted-foreground">Issue date</dt><dd className="font-medium">{formatDate(invoice.issueDate, "medium")}</dd></div>
            <div><dt className="text-meta text-muted-foreground">Due date</dt><dd className={cn("font-medium", invoice.status === "overdue" && "text-danger-soft-foreground")}>{formatDate(invoice.dueDate, "medium")}</dd></div>
            <div><dt className="text-meta text-muted-foreground">Amount due</dt><dd className="tabular font-semibold">{formatMinor(balance, invoice.currency)}</dd></div>
          </dl>
        </div>

        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[30rem] text-label">
            <caption className="sr-only">Line items</caption>
            <thead>
              <tr className="border-b text-left text-meta text-muted-foreground">
                <th scope="col" className="py-2 pr-3 font-medium">Description</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Qty</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Unit price</th>
                <th scope="col" className="py-2 pl-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {invoice.lineItems.map((item, i) => (
                <tr key={i}>
                  <td className="py-3 pr-3 font-medium">{item.description}</td>
                  <td className="tabular px-3 py-3 text-right text-muted-foreground">{item.quantity}</td>
                  <td className="tabular px-3 py-3 text-right text-muted-foreground">{formatMinor(item.unitAmountMinor, invoice.currency)}</td>
                  <td className="tabular py-3 pl-3 text-right font-medium">{formatMinor(item.amountMinor, invoice.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="mt-4 ml-auto grid max-w-xs gap-2 text-label">
          <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular">{formatMinor(invoice.subtotalMinor + invoice.discountMinor, invoice.currency)}</dd></div>
          {invoice.discountMinor > 0 ? <div className="flex justify-between"><dt className="text-muted-foreground">Discount</dt><dd className="tabular">−{formatMinor(invoice.discountMinor, invoice.currency)}</dd></div> : null}
          <div className="flex justify-between"><dt className="text-muted-foreground">Tax ({basisPointsToPercent(invoice.taxRateBasisPoints)})</dt><dd className="tabular">{formatMinor(invoice.taxMinor, invoice.currency)}</dd></div>
          <div className="flex justify-between border-t pt-2 text-body font-semibold"><dt>Total</dt><dd className="tabular">{formatMinor(invoice.totalMinor, invoice.currency)}</dd></div>
          {invoice.paidAmountMinor > 0 ? <div className="flex justify-between text-success-soft-foreground"><dt>Paid</dt><dd className="tabular">−{formatMinor(invoice.paidAmountMinor, invoice.currency)}</dd></div> : null}
          <div className="flex justify-between rounded-lg bg-primary-soft px-3 py-2 font-semibold text-primary-soft-foreground"><dt>Balance due</dt><dd className="tabular">{formatMinor(balance, invoice.currency)}</dd></div>
        </dl>

        {invoice.notes || invoice.terms ? (
          <div className="mt-8 grid gap-4 border-t pt-6 text-label sm:grid-cols-2">
            {invoice.notes ? <div><h2 className="mb-1 text-meta font-medium text-muted-foreground">Notes</h2><p>{invoice.notes}</p></div> : null}
            {invoice.terms ? <div><h2 className="mb-1 text-meta font-medium text-muted-foreground">Terms</h2><p className="text-muted-foreground">{invoice.terms}</p></div> : null}
          </div>
        ) : null}
      </article>

      <Card data-print-hidden>
        <CardHeader><CardTitle>Payments</CardTitle><CardDescription>{invoice.payments.length === 0 ? "No payments recorded yet" : `${invoice.payments.length} recorded`}</CardDescription></CardHeader>
        {invoice.payments.length > 0 ? (
          <CardContent>
            <ul className="divide-y">
              {invoice.payments.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-label">
                  <span><span className="font-medium">{methodLabel[p.method]}</span>{p.reference ? <span className="text-muted-foreground"> · {p.reference}</span> : null}<span className="block text-meta text-muted-foreground">{formatDate(p.paidAt, "medium")}</span></span>
                  <span className="tabular font-medium text-success-soft-foreground">{formatMinor(p.amountMinor, invoice.currency)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        ) : null}
      </Card>

      <RecordPaymentDialog key={invoice.payments.length} open={payOpen} onOpenChange={setPayOpen} balanceMinor={balance} currency={invoice.currency} onRecord={record} />
      <ConfirmDialog open={voidOpen} onOpenChange={setVoidOpen} title="Void this invoice?" description="The invoice stays on record marked as void and can no longer be paid. This can't be undone." confirmLabel="Void invoice" destructive onConfirm={voidInvoice} />
    </PageContainer>
  )
}
