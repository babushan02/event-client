"use client"

import * as React from "react"
import { format } from "date-fns"
import { toast } from "sonner"
import type { AxiosError } from "axios"
import { Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"

import { useAuth } from "@/providers/auth-provider"
import { getSessions } from "@/services/session"
import { getTracks } from "@/services/track"
import { addToAgenda, getMyAgenda } from "@/services/agenda"
import type { Session } from "@/types/session"
import type { Track } from "@/types/track"
import type { AgendaClashResponse } from "@/types/agenda"
import { ClashWarningDialog } from "@/sections/agenda/clash-warning-dialog"

const ALL_TRACKS = "all"

export function ScheduleView() {
  const { user } = useAuth()
  const isAttendee = user?.role === "attendee"

  const [sessions, setSessions] = React.useState<Session[]>([])
  const [tracks, setTracks] = React.useState<Track[]>([])
  const [agendaIds, setAgendaIds] = React.useState<Set<number>>(new Set())
  const [isLoading, setIsLoading] = React.useState(true)
  const [trackId, setTrackId] = React.useState<string>(ALL_TRACKS)
  const [speaker, setSpeaker] = React.useState("")
  const [debouncedSpeaker, setDebouncedSpeaker] = React.useState("")
  const [pendingSessionId, setPendingSessionId] = React.useState<number | null>(null)

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [clashSession, setClashSession] = React.useState<Session | null>(null)
  const [clashes, setClashes] = React.useState<Session[]>([])

  React.useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSpeaker(speaker), 300)
    return () => clearTimeout(timeout)
  }, [speaker])

  React.useEffect(() => {
    getTracks().then(setTracks).catch(() => toast.error("Could not load tracks."))
  }, [])

  const refreshAgendaIds = React.useCallback(async () => {
    if (!isAttendee) {
      setAgendaIds(new Set())
      return
    }
    try {
      const agenda = await getMyAgenda()
      setAgendaIds(new Set(agenda.map((s) => s.id)))
    } catch {
      // non-fatal — the "in agenda" state just won't be pre-marked
    }
  }, [isAttendee])

  const loadSessions = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await getSessions({
        trackId: trackId === ALL_TRACKS ? undefined : Number(trackId),
        speaker: debouncedSpeaker || undefined,
        sort: "time",
      })
      setSessions(data)
    } catch {
      toast.error("Could not load the schedule.")
    } finally {
      setIsLoading(false)
    }
  }, [trackId, debouncedSpeaker])

  React.useEffect(() => {
    loadSessions()
  }, [loadSessions])

  React.useEffect(() => {
    refreshAgendaIds()
  }, [refreshAgendaIds])

  async function handleAddToAgenda(session: Session, force = false) {
    setPendingSessionId(session.id)
    try {
      await addToAgenda(session.id, force)
      toast.success(`Added "${session.title}" to your agenda.`)
      setAgendaIds((prev) => new Set(prev).add(session.id))
      setDialogOpen(false)
      loadSessions()
    } catch (error) {
      const axiosError = error as AxiosError<AgendaClashResponse & { error?: string }>
      const responseData = axiosError.response?.data

      if (axiosError.response?.status === 409 && responseData?.clashes) {
        setClashSession(session)
        setClashes(responseData.clashes)
        setDialogOpen(true)
      } else {
        toast.error(responseData?.error || "Could not add session to agenda.")
      }
    } finally {
      setPendingSessionId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Public Schedule</h1>
        <p className="text-muted-foreground">Browse sessions by track, search by speaker.</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        <Select value={trackId} onValueChange={(value) => setTrackId(value ?? ALL_TRACKS)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All tracks" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_TRACKS}>All tracks</SelectItem>
            {tracks.map((t) => (
              <SelectItem key={t.id} value={String(t.id)}>
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by speaker..."
            className="pl-8"
            value={speaker}
            onChange={(e) => setSpeaker(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <p className="text-muted-foreground">No sessions match your filters.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {sessions.map((session) => {
            const inAgenda = agendaIds.has(session.id)
            return (
              <Card key={session.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{session.title}</h3>
                      {session.is_full && <Badge variant="destructive">Full</Badge>}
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
                  {isAttendee && (
                    <Button
                      disabled={inAgenda || session.is_full || pendingSessionId === session.id}
                      onClick={() => handleAddToAgenda(session)}
                    >
                      {inAgenda
                        ? "In your agenda"
                        : session.is_full
                        ? "Full"
                        : pendingSessionId === session.id
                        ? "Adding..."
                        : "Add to agenda"}
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <ClashWarningDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        session={clashSession}
        clashes={clashes}
        isConfirming={pendingSessionId === clashSession?.id}
        onConfirm={() => clashSession && handleAddToAgenda(clashSession, true)}
      />
    </div>
  )
}
