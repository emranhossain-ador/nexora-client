"use client"

import { Menu } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Logo } from "@/components/shared/logo"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { routes } from "@/lib/routes"

const links = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: routes.pricing, label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
]

export function MarketingHeader() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link href={routes.home} aria-label="Nexora home"><Logo /></Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.label} href={l.href} className="rounded-md px-3 py-2 text-label text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">{l.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" className="hidden sm:inline-flex"><Link href={routes.login}>Sign in</Link></Button>
          <Button asChild className="hidden sm:inline-flex"><Link href={routes.register}>Get started</Link></Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild><Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu"><Menu /></Button></SheetTrigger>
            <SheetContent side="right" className="w-[min(20rem,90vw)]">
              <SheetHeader><SheetTitle><Logo /></SheetTitle><SheetDescription className="sr-only">Site navigation</SheetDescription></SheetHeader>
              <nav aria-label="Mobile" className="grid gap-1 px-4">
                {links.map((l) => (
                  <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-body font-medium hover:bg-accent">{l.label}</Link>
                ))}
              </nav>
              <div className="mt-auto grid gap-2 p-4">
                <Button asChild variant="outline" size="lg"><Link href={routes.login} onClick={() => setOpen(false)}>Sign in</Link></Button>
                <Button asChild size="lg"><Link href={routes.register} onClick={() => setOpen(false)}>Get started free</Link></Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
