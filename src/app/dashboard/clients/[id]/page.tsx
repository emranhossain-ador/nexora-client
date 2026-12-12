import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ClientDetailView } from "@/features/clients/components/client-detail-view"
import { getClientDetail, getClientIds } from "@/services"

export async function generateStaticParams() {
  return (await getClientIds()).map((id) => ({ id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: (await getClientDetail(id))?.client.name ?? "Client" }
}

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const detail = await getClientDetail(id)
  if (!detail) notFound()
  return <ClientDetailView detail={detail} />
}
