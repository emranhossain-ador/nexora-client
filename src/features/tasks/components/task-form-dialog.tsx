"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Trash2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { FormDialog } from "@/components/shared/form-dialog"
import { SelectField, TextField, TextareaField } from "@/components/shared/form-fields"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { mockObjectId } from "@/lib/mock-id"
import { priorityTone, taskStatusTone } from "@/lib/status"
import { TASK_PRIORITIES, TASK_STATUSES, type TaskStatus } from "@/types/domain"
import type { TaskFormOptions } from "@/services/tasks"
import type { TaskView, UserSummary } from "@/types/views"

import { parseTags, taskFormSchema, type TaskFormValues } from "../schemas"

function TaskForm({
  task,
  defaultStatus,
  options,
  currentUser,
  onSave,
  onDelete,
  onClose,
}: {
  task: TaskView | null
  defaultStatus: TaskStatus
  options: TaskFormOptions
  currentUser: UserSummary
  onSave: (task: TaskView) => void
  onDelete: (id: string) => void
  onClose: () => void
}) {
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      projectId: task?.projectId ?? "",
      status: task?.status ?? defaultStatus,
      priority: task?.priority ?? "medium",
      assigneeIds: task?.assigneeIds ?? [],
      dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : "",
      tags: task?.tags.join(", ") ?? "",
    },
  })

  function submit(v: TaskFormValues) {
    const project = options.projects.find((p) => p._id === v.projectId)!
    const now = new Date().toISOString()
    const saved: TaskView = {
      ...(task ?? {
        _id: mockObjectId(),
        organizationId: "",
        parentId: null,
        position: 0,
        startDate: null,
        estimateMinutes: null,
        checklist: [],
        deletedAt: null,
        createdBy: currentUser._id,
        createdAt: now,
      }),
      projectId: project._id,
      title: v.title,
      description: v.description || null,
      status: v.status,
      priority: v.priority,
      assigneeIds: v.assigneeIds,
      dueDate: v.dueDate ? `${v.dueDate}T12:00:00.000Z` : null,
      tags: parseTags(v.tags),
      completedAt: v.status === "done" ? (task?.completedAt ?? now) : null,
      updatedBy: currentUser._id,
      updatedAt: now,
      project: { _id: project._id, name: project.name, slug: project.slug, color: project.color },
      assignees: options.assignees.filter((a) => v.assigneeIds.includes(a._id)),
    }
    onSave(saved)
    toast.success(task ? "Task updated" : "Task created", { description: "Demo data: it isn't saved after a refresh." })
    onClose()
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="grid gap-4" noValidate>
        <TextField control={form.control} name="title" label="Title" placeholder="What needs to be done?" />
        <TextareaField control={form.control} name="description" label="Description" placeholder="Add context, links or acceptance criteria" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField control={form.control} name="projectId" label="Project" placeholder="Choose a project" options={options.projects.map((p) => ({ value: p._id, label: p.name }))} />
          <SelectField control={form.control} name="status" label="Status" options={TASK_STATUSES.map((s) => ({ value: s, label: taskStatusTone[s].label }))} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField control={form.control} name="priority" label="Priority" options={TASK_PRIORITIES.map((p) => ({ value: p, label: priorityTone[p].label }))} />
          <TextField control={form.control} name="dueDate" label="Due date" type="date" />
        </div>
        <FormField
          control={form.control}
          name="assigneeIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Assignees</FormLabel>
              <ul className="grid max-h-40 gap-1 overflow-y-auto rounded-md border p-1.5">
                {options.assignees.map((a) => {
                  const checked = field.value.includes(a._id)
                  return (
                    <li key={a._id}>
                      <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-accent">
                        <FormControl>
                          <Checkbox checked={checked} onCheckedChange={(v) => field.onChange(v === true ? [...field.value, a._id] : field.value.filter((id: string) => id !== a._id))} />
                        </FormControl>
                        <UserAvatar name={a.name} image={a.image} size="sm" />
                        <span className="text-label">{a.name}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
              <FormMessage />
            </FormItem>
          )}
        />
        <TextField control={form.control} name="tags" label="Tags" placeholder="design, frontend" description="Separate tags with commas." />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          {task ? (
            <Button type="button" variant="ghost" className="text-destructive hover:text-destructive sm:mr-auto" onClick={() => onDelete(task._id)}>
              <Trash2 /> Delete task
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit">{task ? "Save changes" : "Create task"}</Button>
        </div>
      </form>
    </Form>
  )
}

export function TaskFormDialog({
  open,
  onOpenChange,
  task,
  defaultStatus = "todo",
  options,
  currentUser,
  onSave,
  onDelete,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: TaskView | null
  defaultStatus?: TaskStatus
  options: TaskFormOptions
  currentUser: UserSummary
  onSave: (task: TaskView) => void
  onDelete: (id: string) => void
}) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={task ? "Edit task" : "New task"} description={task ? "Update the details, assignees or status." : "Add a task to a project and assign it to your team."}>
      <TaskForm key={task?._id ?? `new-${defaultStatus}`} task={task} defaultStatus={defaultStatus} options={options} currentUser={currentUser} onSave={onSave} onDelete={onDelete} onClose={() => onOpenChange(false)} />
    </FormDialog>
  )
}
