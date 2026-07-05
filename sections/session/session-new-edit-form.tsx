"use client"

import * as React from "react"
import { toast } from "sonner"
import type { AxiosError } from "axios"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { createSession, updateSession } from "@/services/session"
import type { Session, SessionFormValues } from "@/types/session"
import type { Track } from "@/types/track"

function toLocalInputValue(iso: string) {
  const date = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`
}

const emptyValues: SessionFormValues = {
  title: "",
  speaker: "",
  track_id: 0,
  room: "",
  start_time: "",
  end_time: "",
  capacity: 0,
}

export function SessionNewEditForm({
  open,
  onOpenChange,
  tracks,
  session,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  tracks: Track[]
  session: Session | null
  onSaved: () => void
}) {
  const [values, setValues] = React.useState<SessionFormValues>(emptyValues)
  const [isSaving, setIsSaving] = React.useState(false)
  const isEditing = Boolean(session)

  React.useEffect(() => {
    if (session) {
      setValues({
        title: session.title,
        speaker: session.speaker,
        track_id: session.track_id,
        room: session.room,
        start_time: toLocalInputValue(session.start_time),
        end_time: toLocalInputValue(session.end_time),
        capacity: session.capacity,
      })
    } else {
      setValues({ ...emptyValues, track_id: tracks[0]?.id ?? 0 })
    }
  }, [session, tracks, open])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setIsSaving(true)
    try {
      if (isEditing && session) {
        await updateSession(session.id, values)
        toast.success("Session updated.")
      } else {
        await createSession(values)
        toast.success("Session created.")
      }
      onSaved()
      onOpenChange(false)
    } catch (error) {
      const data = (error as AxiosError<{ errors?: string[]; error?: string }>).response?.data
      toast.error(data?.errors?.[0] || data?.error || "Could not save session.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit session" : "New session"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update the details for this session." : "Add a new session to the schedule."}
          </DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              required
              value={values.title}
              onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="speaker">Speaker</Label>
              <Input
                id="speaker"
                required
                value={values.speaker}
                onChange={(e) => setValues((v) => ({ ...v, speaker: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="room">Room</Label>
              <Input
                id="room"
                required
                value={values.room}
                onChange={(e) => setValues((v) => ({ ...v, room: e.target.value }))}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Track</Label>
              <Select
                value={values.track_id ? String(values.track_id) : ""}
                onValueChange={(value) => setValues((v) => ({ ...v, track_id: Number(value ?? 0) }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a track" />
                </SelectTrigger>
                <SelectContent>
                  {tracks.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input
                id="capacity"
                type="number"
                min={0}
                required
                value={values.capacity}
                onChange={(e) => setValues((v) => ({ ...v, capacity: Number(e.target.value) }))}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="start_time">Start</Label>
              <Input
                id="start_time"
                type="datetime-local"
                required
                value={values.start_time}
                onChange={(e) => setValues((v) => ({ ...v, start_time: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="end_time">End</Label>
              <Input
                id="end_time"
                type="datetime-local"
                required
                value={values.end_time}
                onChange={(e) => setValues((v) => ({ ...v, end_time: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !values.track_id}>
              {isSaving ? "Saving..." : isEditing ? "Save changes" : "Create session"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
