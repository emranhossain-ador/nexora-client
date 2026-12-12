"use client"

import { Mail, MailPlus, RotateCw, SearchX, UserPlus, Users, X } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { DataTable, type Column } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterSelect } from "@/components/shared/filter-select"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { SearchInput } from "@/components/shared/search-input"
import { StatCard } from "@/components/shared/stat-card"
import { InvitationStatusBadge, RoleBadge, UserStatusBadge } from "@/components/shared/status-badges"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { usePaged } from "@/hooks/use-paged"
import { formatDate, formatRelative } from "@/lib/dates"
import { routes } from "@/lib/routes"
import { roleDescription, roleLabel } from "@/lib/status"
import { useCreateDialog } from "@/lib/use-create-dialog"
import { MEMBER_ROLES, type MemberRole } from "@/types/domain"
import type { InvitationView, MemberView, UserSummary } from "@/types/views"

import { InviteDialog } from "./invite-dialog"

type ProjectRef = { _id: string; name: string; slug: string; color: string | null; memberIds: string[] }

export function TeamView({ initialMembers, initialInvitations, projects, currentUser, currentRole }: { initialMembers: MemberView[]; initialInvitations: InvitationView[]; projects: ProjectRef[]; currentUser: UserSummary; currentRole: MemberRole }) {
  const [members, setMembers] = useState(initialMembers)
  const [invitations, setInvitations] = useState(initialInvitations)
  const [query, setQuery] = useState("")
  const [role, setRole] = useState("all")
  const [status, setStatus] = useState("all")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const dialog = useCreateDialog()
  const canManage = currentRole === "owner" || currentRole === "admin"

  const pending = invitations.filter((i) => i.status === "pending")
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return members.filter((m) => (role === "all" || m.member.role === role) && (status === "all" || m.user.status === status) && (!q || `${m.user.name} ${m.user.email}`.toLowerCase().includes(q)))
  }, [members, query, role, status])
  const paged = usePaged(filtered, 10)
  const selected = members.find((m) => m.user._id === selectedId) ?? null
  const selectedProjects = selected ? projects.filter((p) => p.memberIds.includes(selected.user._id)) : []

  function changeRole(userId: string, next: MemberRole) {
    setMembers((rows) => rows.map((m) => (m.user._id === userId ? { ...m, member: { ...m.member, role: next } } : m)))
    toast.success(`Role changed to ${roleLabel[next]}`)
  }

  const columns: Column<MemberView>[] = [
    {
      id: "member",
      header: "Member",
      cell: (m) => (
        <button type="button" onClick={() => setSelectedId(m.user._id)} className="group flex min-w-0 items-center gap-3 text-left">
          <UserAvatar name={m.user.name} image={m.user.image} size="lg" />
          <span className="min-w-0"><span className="block truncate text-label font-medium group-hover:text-primary">{m.user.name}{m.user._id === currentUser._id ? <span className="ml-1.5 text-meta font-normal text-muted-foreground">(you)</span> : null}</span><span className="block truncate text-meta text-muted-foreground">{m.user.email}</span></span>
        </button>
      ),
    },
    { id: "role", header: "Role", cell: (m) => <RoleBadge role={m.member.role} /> },
    { id: "projects", header: "Projects", hideBelow: "lg", cell: (m) => <span className="tabular text-label">{m.projectCount}</span> },
    { id: "tasks", header: "Open tasks", hideBelow: "lg", cell: (m) => <span className="tabular text-label">{m.openTaskCount}</span> },
    { id: "status", header: "Status", cell: (m) => <UserStatusBadge status={m.user.status} /> },
    { id: "joined", header: "Joined", hideBelow: "xl", cell: (m) => <span className="text-label text-muted-foreground">{formatDate(m.member.createdAt, "short")}</span> },
    { id: "view", header: <span className="sr-only">Details</span>, align: "right", cell: (m) => <Button variant="ghost" size="sm" onClick={() => setSelectedId(m.user._id)}>Details<span className="sr-only"> for {m.user.name}</span></Button> },
  ]

  return (
    <PageContainer>
      <PageHeader title="Team members" description="Manage who has access to your workspace and what they can do." actions={canManage ? <Button onClick={() => dialog.setOpen(true)}><UserPlus /> Invite member</Button> : undefined} />

      <section aria-label="Team statistics" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Members" value={members.length} icon={Users} hint="In this workspace" />
        <StatCard label="Active" value={members.filter((m) => m.user.status === "active").length} tone="success" hint={`${members.filter((m) => m.user.status === "suspended").length} suspended`} />
        <StatCard label="Pending invitations" value={pending.length} tone="warning" hint="Waiting to join" />
        <StatCard label="Admins & owners" value={members.filter((m) => m.member.role === "owner" || m.member.role === "admin").length} tone="neutral" hint="Can manage the workspace" />
      </section>

      <Tabs defaultValue="members" className="gap-5">
        <TabsList>
          <TabsTrigger value="members">Members <span className="tabular text-meta text-muted-foreground">{members.length}</span></TabsTrigger>
          <TabsTrigger value="invitations">Invitations <span className="tabular text-meta text-muted-foreground">{pending.length}</span></TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <SearchInput label="Search members" placeholder="Search by name or email…" value={query} onChange={(v) => { setQuery(v); paged.reset() }} />
            <div className="flex flex-wrap gap-2 lg:ml-auto">
              <FilterSelect label="Role" value={role} onValueChange={(v) => { setRole(v); paged.reset() }} options={[{ value: "all", label: "All" }, ...MEMBER_ROLES.map((r) => ({ value: r, label: roleLabel[r] }))]} />
              <FilterSelect label="Status" value={status} onValueChange={(v) => { setStatus(v); paged.reset() }} options={[{ value: "all", label: "All" }, { value: "active", label: "Active" }, { value: "suspended", label: "Suspended" }]} />
            </div>
          </div>
          {filtered.length === 0 ? (
            <EmptyState icon={SearchX} title="No members match your filters" description="Try a different name or clear the filters." action={<Button variant="outline" onClick={() => { setQuery(""); setRole("all"); setStatus("all") }}>Clear filters</Button>} />
          ) : (
            <>
              <DataTable
                caption="Team members"
                columns={columns}
                rows={paged.pageItems}
                getRowId={(m) => m.member._id}
                renderCard={(m) => (
                  <Card className="gap-3 py-4">
                    <button type="button" onClick={() => setSelectedId(m.user._id)} className="flex items-center gap-3 px-4 text-left">
                      <UserAvatar name={m.user.name} image={m.user.image} size="lg" />
                      <span className="min-w-0 flex-1"><span className="block truncate text-label font-medium">{m.user.name}</span><span className="block truncate text-meta text-muted-foreground">{m.user.email}</span></span>
                    </button>
                    <div className="flex flex-wrap items-center gap-2 px-4"><RoleBadge role={m.member.role} /><UserStatusBadge status={m.user.status} /><span className="ml-auto text-meta text-muted-foreground">{m.projectCount} projects · {m.openTaskCount} open</span></div>
                  </Card>
                )}
              />
              <Pagination rangeStart={paged.rangeStart} rangeEnd={paged.rangeEnd} hasPrev={paged.hasPrev} hasNext={paged.hasNext} onPrev={paged.prev} onNext={paged.next} pageSize={paged.pageSize} onPageSizeChange={paged.setPageSize} />
            </>
          )}
        </TabsContent>

        <TabsContent value="invitations" className="space-y-3">
          {invitations.length === 0 ? (
            <EmptyState icon={MailPlus} title="No invitations" description="Invite colleagues to give them access to the workspace." action={canManage ? <Button onClick={() => dialog.setOpen(true)}><UserPlus /> Invite member</Button> : undefined} />
          ) : (
            <ul className="grid gap-3">
              {invitations.map((inv) => (
                <li key={inv._id} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border bg-card p-4 shadow-xs">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"><Mail className="size-4" aria-hidden /></span>
                  <span className="min-w-0 flex-1 basis-52">
                    <span className="block truncate text-label font-medium">{inv.email}</span>
                    <span className="block text-meta text-muted-foreground">{roleLabel[inv.role]} · invited {formatRelative(inv.createdAt)}{inv.inviter ? ` by ${inv.inviter.name}` : ""}</span>
                  </span>
                  <InvitationStatusBadge status={inv.status} />
                  {inv.status === "pending" && canManage ? (
                    <span className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => toast.success(`Invitation resent to ${inv.email}`, { description: "Demo only: no email is sent." })}><RotateCw /> Resend</Button>
                      <Button variant="ghost" size="sm" onClick={() => { setInvitations((rows) => rows.map((r) => (r._id === inv._id ? { ...r, status: "canceled" } : r))); toast.success("Invitation canceled") }}><X /> Cancel</Button>
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <Sheet open={selected !== null} onOpenChange={(o) => { if (!o) setSelectedId(null) }}>
        <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
          {selected ? (
            <>
              <SheetHeader className="items-center gap-3 border-b p-6 text-center">
                <UserAvatar name={selected.user.name} image={selected.user.image} size="xl" />
                <div className="space-y-1"><SheetTitle>{selected.user.name}</SheetTitle><SheetDescription>{selected.user.email}</SheetDescription></div>
                <div className="flex gap-2"><RoleBadge role={selected.member.role} /><UserStatusBadge status={selected.user.status} /></div>
              </SheetHeader>
              <div className="space-y-6 p-6">
                <dl className="grid grid-cols-3 gap-2 text-center">
                  {[["Projects", selected.projectCount], ["Open tasks", selected.openTaskCount], ["Completed", selected.completedTaskCount]].map(([l, v]) => (
                    <div key={String(l)} className="rounded-lg bg-muted/60 p-3"><dd className="tabular text-xl font-semibold">{v}</dd><dt className="text-meta text-muted-foreground">{l}</dt></div>
                  ))}
                </dl>
                <div className="space-y-2">
                  <label htmlFor="member-role" className="text-label font-medium">Role</label>
                  <Select value={selected.member.role} onValueChange={(v) => changeRole(selected.user._id, v as MemberRole)} disabled={!canManage || selected.member.role === "owner"}>
                    <SelectTrigger id="member-role" className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>{MEMBER_ROLES.filter((r) => r !== "owner").map((r) => <SelectItem key={r} value={r}>{roleLabel[r]}</SelectItem>)}{selected.member.role === "owner" ? <SelectItem value="owner">{roleLabel.owner}</SelectItem> : null}</SelectContent>
                  </Select>
                  <p className="text-meta text-muted-foreground">{roleDescription[selected.member.role]}</p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-label font-medium">Projects</h3>
                  {selectedProjects.length === 0 ? <p className="text-label text-muted-foreground">Not on any projects.</p> : (
                    <ul className="divide-y rounded-lg border">
                      {selectedProjects.map((p) => (
                        <li key={p._id}><Link href={routes.project(p.slug)} className="flex items-center gap-2.5 px-3 py-2.5 text-label hover:bg-accent"><span className="size-2.5 rounded-full" style={{ background: p.color ?? "var(--primary)" }} aria-hidden />{p.name}</Link></li>
                      ))}
                    </ul>
                  )}
                </div>
                <p className="text-meta text-muted-foreground">Member since {formatDate(selected.member.createdAt, "long")}</p>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <InviteDialog open={dialog.open} onOpenChange={dialog.setOpen} inviter={currentUser} existingEmails={[...members.map((m) => m.user.email.toLowerCase()), ...pending.map((i) => i.email.toLowerCase())]} onInvite={(i) => setInvitations((rows) => [i, ...rows])} />
    </PageContainer>
  )
}
