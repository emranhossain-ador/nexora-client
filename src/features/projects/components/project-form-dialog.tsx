"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { FormDialog } from "@/components/shared/form-dialog"
import { SelectField, TextField, TextareaField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { slugify } from "@/lib/format"
import { mockObjectId } from "@/lib/mock-id"
import { projectStatusTone } from "@/lib/status"
import { PROJECT_STATUSES } from "@/types/domain"
import type { ClientSummary, ProjectView, UserSummary } from "@/types/views"

import { NO_CLIENT, projectFormSchema, type ProjectFormValues } from "../schemas"

const COLORS = ["#6366f1", "#8b5cf6", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"]

export function ProjectFormDialog({
  open,
  onOpenChange,
  clients,
  currentUser,
  existingSlugs,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  clients: ClientSummary[]
  currentUser: UserSummary
  existingSlugs: string[]
  onCreate: (project: ProjectView) => void
}) {
  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: { name: "", clientId: NO_CLIENT, description: "", status: "planning", startDate: "", dueDate: "" },
  })

  function submit(values: ProjectFormValues) {
    const base = slugify(values.name) || "project"
    let slug = base
    for (let n = 2; existingSlugs.includes(slug); n++) slug = `${base}-${n}`
    const now = new Date().toISOString()
    const client = clients.find((c) => c._id === values.clientId) ?? null
    onCreate({
      _id: mockObjectId(),
      organizationId: "",
      name: values.name,
      slug,
      description: values.description || null,
      status: values.status,
      clientId: client?._id ?? null,
      memberIds: [currentUser._id],
      startDate: values.startDate ? `${values.startDate}T12:00:00.000Z` : null,
      dueDate: values.dueDate ? `${values.dueDate}T12:00:00.000Z` : null,
      color: COLORS[existingSlugs.length % COLORS.length],
      deletedAt: null,
      createdBy: currentUser._id,
      createdAt: now,
      updatedAt: now,
      client,
      members: [currentUser],
      createdByUser: currentUser,
      progress: { total: 0, done: 0, open: 0, percent: 0 },
      isOverdue: false,
      localOnly: true,
    })
    toast.success(`Project “${values.name}” created`, { description: "Demo data: it isn't saved after a refresh." })
    form.reset()
    onOpenChange(false)
  }

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="New project" description="Set up a project to track tasks, people and billing.">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submit)} className="grid gap-4" noValidate>
          <TextField control={form.control} name="name" label="Project name" placeholder="e.g. Website redesign" />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              control={form.control}
              name="clientId"
              label="Client"
              options={[{ value: NO_CLIENT, label: "Internal (no client)" }, ...clients.map((c) => ({ value: c._id, label: c.name }))]}
            />
            <SelectField
              control={form.control}
              name="status"
              label="Status"
              options={PROJECT_STATUSES.filter((s) => s !== "cancelled" && s !== "completed").map((s) => ({ value: s, label: projectStatusTone[s].label }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField control={form.control} name="startDate" label="Start date" type="date" />
            <TextField control={form.control} name="dueDate" label="Deadline" type="date" />
          </div>
          <TextareaField control={form.control} name="description" label="Description" placeholder="What is this project about?" />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Create project</Button>
          </div>
        </form>
      </Form>
    </FormDialog>
  )
}
