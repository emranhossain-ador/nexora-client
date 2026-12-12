import type { Metadata } from "next"

import { ClientsView } from "@/features/clients/components/clients-view"
import { getActiveOrganization, getClients, getCurrentUser } from "@/services"

export const metadata: Metadata = { title: "Clients" }

export default async function ClientsPage() {
  const [clients, org, user] = await Promise.all([getClients(), getActiveOrganization(), getCurrentUser()])
  return <ClientsView initialClients={clients} defaultCurrency={org.defaultCurrency} currentUserId={user._id} />
}
