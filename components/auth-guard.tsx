"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { useAuth } from "@/providers/auth-provider"
import type { UserRole } from "@/types/user"

export function AuthenticatedRoute({
  roles,
  children,
}: {
  roles?: UserRole[]
  children: React.ReactNode
}) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  React.useEffect(() => {
    if (isLoading) return
    if (!user) {
      router.replace("/auth/login")
      return
    }
    if (roles && !roles.includes(user.role)) {
      router.replace("/")
    }
  }, [isLoading, user, roles, router])

  if (isLoading || !user || (roles && !roles.includes(user.role))) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading...
      </div>
    )
  }

  return <>{children}</>
}

export function GuestRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  React.useEffect(() => {
    if (!isLoading && user) {
      router.replace("/")
    }
  }, [isLoading, user, router])

  if (isLoading || user) {
    return null
  }

  return <>{children}</>
}
