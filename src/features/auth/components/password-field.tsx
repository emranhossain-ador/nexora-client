"use client"

import { Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import type { Control, FieldPath, FieldValues } from "react-hook-form"

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { passwordScore } from "../schemas"

const labels = ["Too short", "Weak", "Okay", "Good", "Strong"]
const tones = ["bg-muted", "bg-destructive", "bg-warning", "bg-chart-3", "bg-success"]

export function PasswordStrength({ value }: { value: string }) {
  const score = value ? passwordScore(value) : 0
  if (!value) return null
  return (
    <div className="space-y-1.5" aria-live="polite">
      <div className="flex gap-1" aria-hidden>
        {[1, 2, 3, 4].map((i) => <span key={i} className={cn("h-1 flex-1 rounded-full bg-muted transition-colors", i <= score && tones[score])} />)}
      </div>
      <p className="text-meta text-muted-foreground">Password strength: <span className="font-medium text-foreground">{labels[score]}</span></p>
    </div>
  )
}

export function PasswordField<T extends FieldValues>({ control, name, label, autoComplete, action, showStrength = false }: { control: Control<T>; name: FieldPath<T>; label: string; autoComplete: string; action?: React.ReactNode; showStrength?: boolean }) {
  const [visible, setVisible] = useState(false)
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <div className="flex items-center justify-between gap-2"><FormLabel>{label}</FormLabel>{action}</div>
          <div className="relative">
            <FormControl>
              <Input {...field} value={field.value ?? ""} type={visible ? "text" : "password"} autoComplete={autoComplete} className="pr-11" />
            </FormControl>
            <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
              {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {showStrength ? <PasswordStrength value={field.value ?? ""} /> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
