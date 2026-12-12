import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { InvoiceDetailView } from "@/features/invoices/components/invoice-detail-view"
import { getInvoiceDetail, getInvoiceIds } from "@/services"

export async function generateStaticParams() {
  return (await getInvoiceIds()).map((id) => ({ id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const detail = await getInvoiceDetail(id)
  return { title: detail?.invoice.number ?? "Invoice" }
}

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const detail = await getInvoiceDetail(id)
  if (!detail) notFound()
  return <InvoiceDetailView detail={detail} />
}
