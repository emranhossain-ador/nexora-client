import type { Metadata } from "next"

import { InvoicesView } from "@/features/invoices/components/invoices-view"
import { getInvoiceFormOptions, getInvoices } from "@/services"

export const metadata: Metadata = { title: "Invoices" }

export default async function InvoicesPage() {
  const [invoices, options] = await Promise.all([getInvoices(), getInvoiceFormOptions()])
  return <InvoicesView initialInvoices={invoices} options={options} />
}
