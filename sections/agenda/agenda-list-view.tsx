"use client"

import * as React from "react"
import { format } from "date-fns"
import { toast } from "sonner"
import { Download, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

import { getMyAgenda, removeFromAgenda, exportAgenda } from "@/services/agenda"
import { downloadBlob } from "@/lib/download-file"
import type { Session } from "@/types/session"

export function AgendaListView() {
  const [sessions, setSessions] = React.useState<Session[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [removingId, setRemovingId] = React.useState<number | null>(null)
  const [exportingFormat, setExportingFormat] = React.useState<"csv" | "pdf" | null>(null)

  const load = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await getMyAgenda()
      setSessions(data)
    } catch {
      toast.error("Could not load your agenda.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleRemove(session: Session) {
    setRemovingId(session.id)
    try {
      await removeFromAgenda(session.id)
      toast.success(`Removed "${session.title}" from your agenda.`)
      setSessions((prev) => prev.filter((s) => s.id !== session.id))
    } catch {
      toast.error("Could not remove session.")
    } finally {
      setRemovingId(null)
    }
  }

  async function handleExport(format: "csv" | "pdf") {
    setExportingFormat(format)
    try {
      const blob = await exportAgenda(format)
      downloadBlob(blob, `my-agenda.${format}`)
    } catch {
      toast.error("Could not export agenda.")
    } finally {
      setExportingFormat(null)
    }
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">My Agenda</h1>
          <p className="text-muted-foreground">
            Saved to your account &mdash; persists across logins and devices.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={exportingFormat !== null || sessions.length === 0}
            onClick={() => handleExport("csv")}
          >
            <Download className="mr-1 size-4" />
            {exportingFormat === "csv" ? "Exporting..." : "CSV"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={exportingFormat !== null || sessions.length === 0}
            onClick={() => handleExport("pdf")}
          >
            <Download className="mr-1 size-4" />
            {exportingFormat === "pdf" ? "Exporting..." : "PDF"}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <p className="text-muted-foreground">
          Your agenda is empty. Head to the schedule to add some sessions.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {sessions.map((session) => (
            <Card key={session.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{session.title}</h3>
                    {session.track_name && <Badge variant="secondary">{session.track_name}</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {session.speaker} &middot; {session.room}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(session.start_time), "EEE MMM d, HH:mm")} &ndash;{" "}
                    {format(new Date(session.end_time), "HH:mm")}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={removingId === session.id}
                  onClick={() => handleRemove(session)}
                >
                  <Trash2 className="mr-1 size-4" />
                  {removingId === session.id ? "Removing..." : "Remove"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
