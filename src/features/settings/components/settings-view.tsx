"use client"

import { Check, CreditCard, Laptop, Moon, Palette, Settings2, Sun, Trash2, User as UserIcon, Users, Bell, Building2, type LucideIcon } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useTheme } from "next-themes"
import { useState } from "react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { PageContainer } from "@/components/shared/page-container"
import { PageHeader } from "@/components/shared/page-header"
import { RoleBadge } from "@/components/shared/status-badges"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { plans } from "@/config/plans"
import { routes } from "@/lib/routes"
import { roleDescription } from "@/lib/status"
import { cn } from "@/lib/utils"
import { MEMBER_ROLES, type MemberRole, type Organization, type User } from "@/types/domain"

import { OrganizationForm, ProfileForm, RegionalForm } from "./settings-forms"

const sections: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "general", label: "General", icon: Settings2 },
  { value: "profile", label: "Profile", icon: UserIcon },
  { value: "organization", label: "Organization", icon: Building2 },
  { value: "team", label: "Team", icon: Users },
  { value: "notifications", label: "Notifications", icon: Bell },
  { value: "appearance", label: "Appearance", icon: Palette },
  { value: "billing", label: "Billing", icon: CreditCard },
]

const notificationGroups = [
  { title: "Tasks", items: [["task_assigned", "Assigned to me", "When someone assigns you a task", true], ["task_due", "Due soon", "A reminder before your tasks are due", true], ["mentions", "Mentions", "When a teammate mentions you", true]] },
  { title: "Invoices", items: [["invoice_paid", "Payment received", "When a client pays an invoice", true], ["invoice_overdue", "Overdue invoices", "When an invoice passes its due date", true]] },
  { title: "Workspace", items: [["member_joined", "New members", "When someone joins the workspace", false], ["digest", "Weekly summary", "A Monday recap of projects and deadlines", false]] },
] as const

function NotificationPrefs() {
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() => Object.fromEntries(notificationGroups.flatMap((g) => g.items.map((i) => [i[0], i[3]]))))
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification preferences</CardTitle>
        <CardDescription>Choose which email notifications you receive.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <p className="rounded-lg bg-warning-soft px-3 py-2.5 text-label text-warning-soft-foreground">Preview only: notification preferences aren’t stored yet, so these choices reset when you leave the page.</p>
        {notificationGroups.map((g) => (
          <fieldset key={g.title} className="grid gap-1">
            <legend className="mb-2 text-label font-medium">{g.title}</legend>
            {g.items.map(([id, label, hint]) => (
              <div key={id} className="flex items-center justify-between gap-4 rounded-lg px-1 py-2">
                <div className="min-w-0"><label htmlFor={`pref-${id}`} className="text-label font-medium">{label}</label><p className="text-meta text-muted-foreground">{hint}</p></div>
                <Switch id={`pref-${id}`} checked={prefs[id]} onCheckedChange={(v) => setPrefs((p) => ({ ...p, [id]: v }))} />
              </div>
            ))}
          </fieldset>
        ))}
      </CardContent>
      <CardFooter className="justify-end border-t pt-5"><Button onClick={() => toast.success("Preferences saved", { description: "Demo only: nothing is stored yet." })}>Save preferences</Button></CardFooter>
    </Card>
  )
}

function Appearance() {
  const { theme, setTheme } = useTheme()
  const options = [{ value: "light", label: "Light", icon: Sun }, { value: "dark", label: "Dark", icon: Moon }, { value: "system", label: "System", icon: Laptop }]
  return (
    <Card>
      <CardHeader><CardTitle>Appearance</CardTitle><CardDescription>Pick how Nexora looks on this device.</CardDescription></CardHeader>
      <CardContent>
        <div role="radiogroup" aria-label="Theme" className="grid gap-3 sm:grid-cols-3">
          {options.map(({ value, label, icon: Icon }) => {
            const active = (theme ?? "system") === value
            return (
              <button key={value} type="button" role="radio" aria-checked={active} onClick={() => setTheme(value)} className={cn("group flex flex-col gap-3 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", active ? "border-primary bg-primary-soft/50" : "hover:bg-accent")}>
                <span className={cn("flex h-20 items-center justify-center rounded-lg border", value === "dark" ? "bg-[oklch(0.17_0.02_268)] text-white" : value === "light" ? "bg-white text-slate-900" : "bg-gradient-to-r from-white to-[oklch(0.17_0.02_268)] text-slate-500")}><Icon className="size-6" aria-hidden /></span>
                <span className="flex items-center justify-between text-label font-medium">{label}{active ? <Check className="size-4 text-primary" aria-hidden /> : null}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-4 text-meta text-muted-foreground">Your choice is stored in this browser only.</p>
      </CardContent>
    </Card>
  )
}

function Billing({ organization, canEdit }: { organization: Organization; canEdit: boolean }) {
  return (
    <div className="grid gap-4 lg:gap-6">
      <Card>
        <CardHeader><CardTitle>Current plan</CardTitle><CardDescription>Billing contact: {organization.billingEmail ?? "not set"}</CardDescription></CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3"><span className="text-section capitalize">{organization.plan}</span><Badge variant="success" dot>Active</Badge></div>
          <Button variant="outline" disabled={!canEdit} onClick={() => toast.info("Billing isn't connected in this demo")}>Manage billing</Button>
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const current = p.id === organization.plan
          return (
            <Card key={p.id} className={cn("gap-4", current && "border-primary ring-1 ring-primary/40")}>
              <CardHeader><CardTitle className="flex items-center justify-between">{p.name}{current ? <Badge>Current</Badge> : null}</CardTitle><CardDescription>{p.tagline}</CardDescription></CardHeader>
              <CardContent className="grid gap-4">
                <p className="text-headline text-[1.75rem]">{p.monthly === null ? "Custom" : <>${p.monthly}<span className="text-label font-normal text-muted-foreground"> /user/mo</span></>}</p>
                <ul className="grid gap-2 text-label">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />{f}</li>)}</ul>
                <Button variant={current ? "outline" : "default"} disabled={current || !canEdit} onClick={() => toast.info(`Changing plans isn't connected in this demo`)}>{current ? "Your plan" : p.id === "enterprise" ? "Contact sales" : "Switch plan"}</Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

export function SettingsView({ user, organization, role, roleCounts }: { user: User; organization: Organization; role: MemberRole; roleCounts: Record<MemberRole, number> }) {
  const params = useSearchParams()
  const initial = params.get("tab")
  const [tab, setTab] = useState(sections.some((s) => s.value === initial) ? (initial as string) : "general")
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [confirmText, setConfirmText] = useState("")
  const canEdit = role === "owner" || role === "admin"

  return (
    <PageContainer>
      <PageHeader title="Settings" description="Manage your profile, workspace, team and billing." />
      <Tabs value={tab} onValueChange={setTab} className="flex-col gap-6 lg:flex-row lg:gap-10">
        <div className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:w-56 lg:shrink-0 lg:overflow-visible lg:px-0">
          <TabsList className="h-auto w-max justify-start gap-1 bg-transparent p-0 lg:w-full lg:flex-col lg:items-stretch">
            {sections.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className="h-10 justify-start gap-2.5 rounded-lg px-3 text-label data-[state=active]:bg-primary-soft data-[state=active]:text-primary-soft-foreground data-[state=active]:shadow-none lg:w-full">
                <Icon className="size-4" aria-hidden />{label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="min-w-0 flex-1">
          <TabsContent value="general" className="grid gap-4 lg:gap-6">
            <RegionalForm organization={organization} canEdit={canEdit} />
            <Card className="border-destructive/30">
              <CardHeader><CardTitle className="text-danger-soft-foreground">Danger zone</CardTitle><CardDescription>Deleting a workspace removes access for every member.</CardDescription></CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-md text-label text-muted-foreground">{role === "owner" ? "This can’t be undone. You’ll be asked to type the workspace name to confirm." : "Only the workspace owner can delete it."}</p>
                <Button variant="destructive" disabled={role !== "owner"} onClick={() => setDeleteOpen(true)}><Trash2 /> Delete workspace</Button>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="profile"><ProfileForm user={user} /></TabsContent>
          <TabsContent value="organization"><OrganizationForm organization={organization} canEdit={canEdit} /></TabsContent>
          <TabsContent value="team">
            <Card>
              <CardHeader><CardTitle>Team &amp; roles</CardTitle><CardDescription>Everyone in the workspace has one of these roles.</CardDescription></CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {MEMBER_ROLES.map((r) => (
                    <li key={r} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-3.5">
                      <span className="w-24 shrink-0"><RoleBadge role={r} /></span>
                      <span className="min-w-0 flex-1 basis-56 text-label text-muted-foreground">{roleDescription[r]}</span>
                      <span className="tabular text-label font-medium">{roleCounts[r]} {roleCounts[r] === 1 ? "member" : "members"}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="border-t pt-5"><Button asChild variant="outline"><Link href={routes.team}>Manage members</Link></Button></CardFooter>
            </Card>
          </TabsContent>
          <TabsContent value="notifications"><NotificationPrefs /></TabsContent>
          <TabsContent value="appearance"><Appearance /></TabsContent>
          <TabsContent value="billing"><Billing organization={organization} canEdit={canEdit} /></TabsContent>
        </div>
      </Tabs>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={(o) => { setDeleteOpen(o); if (!o) setConfirmText("") }}
        title={`Delete ${organization.name}?`}
        description={<span className="grid gap-3"><span>This would remove the workspace and all of its data. Type <strong>{organization.name}</strong> to confirm.</span><Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} aria-label="Type the workspace name to confirm" placeholder={organization.name} /></span>}
        confirmLabel="Delete workspace"
        destructive
        onConfirm={() => {
          if (confirmText === organization.name) toast.success("Demo only: the workspace was not deleted")
          else toast.error("The name didn't match, so nothing was deleted")
          setConfirmText("")
        }}
      />
    </PageContainer>
  )
}
