"use client"

import * as React from "react"
import { toast } from "sonner"

import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"

import { getPopularSessions } from "@/services/session"
import type { Session } from "@/types/session"

export default function PopularSessionsPage() {
  const [sessions, setSessions] = React.useState<Session[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    getPopularSessions()
      .then(setSessions)
      .catch(() => toast.error("Could not load popularity rankings."))
      .finally(() => setIsLoading(false))
  }, [])

  const maxCount = Math.max(1, ...sessions.map((s) => s.attendee_count))

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Most Popular Sessions</h1>
        <p className="text-muted-foreground">Ranked by how many attendees added them to their agenda.</p>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <p className="text-muted-foreground">No sessions yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {sessions.map((session, index) => (
            <Card key={session.id}>
              <CardContent className="flex items-center gap-4">
                <span className="w-6 text-center font-mono text-sm text-muted-foreground">
                  #{index + 1}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{session.title}</h3>
                    {session.is_full && <Badge variant="destructive">Full</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {session.speaker} &middot; {session.track_name}
                  </p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(session.attendee_count / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
                <span className="text-lg font-semibold">{session.attendee_count}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
