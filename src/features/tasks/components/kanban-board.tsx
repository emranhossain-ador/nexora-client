"use client"

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Plus } from "lucide-react"
import { useState, type Dispatch, type SetStateAction } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { taskStatusTone } from "@/lib/status"
import { cn } from "@/lib/utils"
import type { TaskStatus } from "@/types/domain"
import type { TaskView } from "@/types/views"

import { TaskCardBody } from "./task-card"

export const BOARD_COLUMNS: { status: TaskStatus; dot: string }[] = [
  { status: "todo", dot: "bg-chart-6" },
  { status: "in_progress", dot: "bg-chart-1" },
  { status: "in_review", dot: "bg-chart-4" },
  { status: "done", dot: "bg-chart-3" },
]

function SortableTask({ task, onOpen }: { task: TaskView; onOpen: (t: TaskView) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task._id })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      aria-label={`${task.title}. Press space to pick up, Enter to open.`}
      onClick={() => onOpen(task)}
      onKeyDown={(e) => {
        listeners?.onKeyDown?.(e)
        if (e.key === "Enter") onOpen(task)
      }}
      className={cn("cursor-grab touch-manipulation rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:cursor-grabbing", isDragging && "opacity-40")}
    >
      <TaskCardBody task={task} className="transition-shadow hover:shadow-md" />
    </div>
  )
}

function Column({ status, dot, tasks, onOpen, onAdd }: { status: TaskStatus; dot: string; tasks: TaskView[]; onOpen: (t: TaskView) => void; onAdd: (s: TaskStatus) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const label = taskStatusTone[status].label
  return (
    <section
      aria-label={`${label}, ${tasks.length} tasks`}
      className="flex w-[82vw] max-w-80 shrink-0 snap-center flex-col rounded-xl border bg-muted/50 sm:w-72 xl:w-auto xl:max-w-none xl:min-w-0 xl:flex-1"
    >
      <header className="flex items-center gap-2 px-3.5 pt-3.5 pb-2.5">
        <span className={cn("size-2.5 rounded-full", dot)} aria-hidden />
        <h3 className="text-card-title">{label}</h3>
        <span className="tabular rounded-full bg-background px-2 text-meta font-medium text-muted-foreground">{tasks.length}</span>
        <Button variant="ghost" size="icon-sm" className="ml-auto -mr-1.5" onClick={() => onAdd(status)} aria-label={`Add task to ${label}`}>
          <Plus />
        </Button>
      </header>
      <div ref={setNodeRef} className={cn("flex min-h-24 flex-1 flex-col gap-2.5 rounded-b-xl p-2.5 pt-1 transition-colors", isOver && "bg-primary-soft/60")}>
        <SortableContext items={tasks.map((t) => t._id)} strategy={verticalListSortingStrategy}>
          {tasks.map((t) => (
            <SortableTask key={t._id} task={t} onOpen={onOpen} />
          ))}
        </SortableContext>
        {tasks.length === 0 ? (
          <p className="flex flex-1 items-center justify-center rounded-lg border border-dashed px-3 py-6 text-center text-meta text-muted-foreground">Drop tasks here</p>
        ) : null}
      </div>
    </section>
  )
}

/**
 * Multi-column sortable board. `tasks` is the full list (order = position within
 * a status); `visibleIds` narrows what is shown so filters never reorder data.
 */
export function KanbanBoard({
  tasks,
  setTasks,
  visibleIds,
  onOpen,
  onAdd,
}: {
  tasks: TaskView[]
  setTasks: Dispatch<SetStateAction<TaskView[]>>
  visibleIds: Set<string>
  onOpen: (t: TaskView) => void
  onAdd: (s: TaskStatus) => void
}) {
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null)
  const [origin, setOrigin] = useState<TaskStatus | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates, keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space"] } })
  )

  const statusOf = (id: UniqueIdentifier): TaskStatus | undefined =>
    BOARD_COLUMNS.find((c) => c.status === id)?.status ?? tasks.find((t) => t._id === id)?.status

  function onDragStart(e: DragStartEvent) {
    setActiveId(e.active.id)
    setOrigin(statusOf(e.active.id) ?? null)
  }

  function onDragOver({ active, over }: DragOverEvent) {
    if (!over) return
    const from = statusOf(active.id)
    const to = statusOf(over.id)
    if (!from || !to || from === to) return
    setTasks((prev) => {
      const moving = prev.find((t) => t._id === active.id)
      if (!moving) return prev
      const rest = prev.filter((t) => t._id !== active.id)
      const index = rest.findIndex((t) => t._id === over.id)
      const next = { ...moving, status: to }
      return index === -1 ? [...rest, next] : [...rest.slice(0, index), next, ...rest.slice(index)]
    })
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null)
    if (over && active.id !== over.id && statusOf(active.id) === statusOf(over.id) && tasks.some((t) => t._id === over.id)) {
      setTasks((prev) => arrayMove(prev, prev.findIndex((t) => t._id === active.id), prev.findIndex((t) => t._id === over.id)))
    }
    const moved = tasks.find((t) => t._id === active.id)
    if (moved && origin && moved.status !== origin) {
      toast.success(`Moved to ${taskStatusTone[moved.status].label}`, { description: moved.title })
    }
    setOrigin(null)
  }

  const activeTask = tasks.find((t) => t._id === activeId)

  return (
    <DndContext id="tasks-board" sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => { setActiveId(null); setOrigin(null) }}>
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0 xl:snap-none xl:overflow-visible xl:pb-0">
        {BOARD_COLUMNS.map((c) => (
          <Column key={c.status} status={c.status} dot={c.dot} tasks={tasks.filter((t) => t.status === c.status && visibleIds.has(t._id))} onOpen={onOpen} onAdd={onAdd} />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180 }}>
        {activeTask ? <TaskCardBody task={activeTask} className="rotate-1 cursor-grabbing shadow-lg ring-1 ring-primary/30" /> : null}
      </DragOverlay>
    </DndContext>
  )
}
