"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/providers/auth-provider"
import { cn } from "@/lib/utils"

export function Navbar() {
  const { user, logout } = useAuth()
  const pathname = usePathname()

  const links: { href: string; label: string; show: boolean }[] = [
    { href: "/schedule", label: "Schedule", show: true },
    { href: "/attendee/agenda", label: "My Agenda", show: user?.role === "attendee" },
    { href: "/admin/sessions", label: "Manage Sessions", show: user?.role === "admin" || user?.role === "organizer" },
    { href: "/admin/popular", label: "Popularity", show: user?.role === "admin" || user?.role === "organizer" },
  ]

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="font-semibold">
          Event Scheduler
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {links
            .filter((l) => l.show)
            .map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "text-muted-foreground transition-colors hover:text-foreground",
                  pathname?.startsWith(l.href) && "text-foreground font-medium"
                )}
              >
                {l.label}
              </Link>
            ))}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {user.name} ({user.role})
              </span>
              <Button variant="outline" size="sm" onClick={logout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button nativeButton={false} variant="ghost" size="sm" render={<Link href="/auth/login" />}>
                Log in
              </Button>
              <Button nativeButton={false} size="sm" render={<Link href="/auth/register" />}>
                Sign up
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
