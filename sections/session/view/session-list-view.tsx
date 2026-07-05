"use client"

import * as React from "react"
import { format } from "date-fns"
import { toast } from "sonner"
import { Pencil, Plus, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"

import { deleteSession, getSessions } from "@/services/session"
import { createTrack, getTracks } from "@/services/track"
import { SessionNewEditForm } from "@/sections/session/session-new-edit-form"
import type { Session } from "@/types/session"
import type { Track } from "@/types/track"

export function SessionListView() {
  const [sessions, setSessions] = React.useState<Session[]>([])
  const [tracks, setTracks] = React.useState<Track[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [formOpen, setFormOpen] = React.useState(false)
  const [editingSession, setEditingSession] = React.useState<Session | null>(null)
  const [newTrackName, setNewTrackName] = React.useState("")
  const [deletingId, setDeletingId] = React.useState<number | null>(null)

  const load = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const [sessionData, trackData] = await Promise.all([getSessions({ sort: "time" }), getTracks()])
      setSessions(sessionData)
      setTracks(trackData)
    } catch {
      toast.error("Could not load sessions.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleAddTrack(event: React.FormEvent) {
    event.preventDefault()
    if (!newTrackName.trim()) return
    try {
      await createTrack(newTrackName.trim())
      setNewTrackName("")
      toast.success("Track created.")
      load()
    } catch {
      toast.error("Could not create track.")
    }
  }

  async function handleDelete(session: Session) {
    setDeletingId(session.id)
    try {
      await deleteSession(session.id)
      toast.success(`Deleted "${session.title}".`)
      setSessions((prev) => prev.filter((s) => s.id !== session.id))
    } catch {
      toast.error("Could not delete session.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Manage Sessions</h1>
          <p className="text-muted-foreground">Create, edit, and remove sessions from the schedule.</p>
        </div>
        <Button
          onClick={() => {
            setEditingSession(null)
            setFormOpen(true)
          }}
        >
          <Plus className="mr-1 size-4" />
          New session
        </Button>
      </div>

      <form onSubmit={handleAddTrack} className="mb-6 flex max-w-sm gap-2">
        <Input
          placeholder="New track name..."
          value={newTrackName}
          onChange={(e) => setNewTrackName(e.target.value)}
        />
        <Button type="submit" variant="outline">
          Add track
        </Button>
      </form>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Speaker</TableHead>
              <TableHead>Track</TableHead>
              <TableHead>Room</TableHead>
              <TableHead>When</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map((session) => (
              <TableRow key={session.id}>
                <TableCell className="font-medium">{session.title}</TableCell>
                <TableCell>{session.speaker}</TableCell>
                <TableCell>{session.track_name}</TableCell>
                <TableCell>{session.room}</TableCell>
                <TableCell>
                  {format(new Date(session.start_time), "MMM d, HH:mm")} &ndash;{" "}
                  {format(new Date(session.end_time), "HH:mm")}
                </TableCell>
                <TableCell>
                  {session.attendee_count}/{session.capacity}{" "}
                  {session.is_full && <Badge variant="destructive">Full</Badge>}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingSession(session)
                      setFormOpen(true)
                    }}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={deletingId === session.id}
                    onClick={() => handleDelete(session)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {sessions.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  No sessions yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      <SessionNewEditForm
        open={formOpen}
        onOpenChange={setFormOpen}
        tracks={tracks}
        session={editingSession}
        onSaved={load}
      />
    </div>
  )
}
