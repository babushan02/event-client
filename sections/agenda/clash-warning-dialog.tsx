"use client"

import { format } from "date-fns"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import type { Session } from "@/types/session"

export function ClashWarningDialog({
  open,
  onOpenChange,
  session,
  clashes,
  onConfirm,
  isConfirming,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  session: Session | null
  clashes: Session[]
  onConfirm: () => void
  isConfirming: boolean
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>This clashes with your agenda</DialogTitle>
          <DialogDescription>
            {session ? (
              <>
                <span className="font-medium text-foreground">{session.title}</span> overlaps with the
                following session(s) already in your agenda:
              </>
            ) : (
              "This session overlaps with something already in your agenda."
            )}
          </DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-2 rounded-md border p-3 text-sm">
          {clashes.map((clash) => (
            <li key={clash.id} className="flex flex-col">
              <span className="font-medium">{clash.title}</span>
              <span className="text-muted-foreground">
                {format(new Date(clash.start_time), "MMM d, HH:mm")} &ndash;{" "}
                {format(new Date(clash.end_time), "HH:mm")} &middot; {clash.room}
              </span>
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={isConfirming}>
            {isConfirming ? "Adding..." : "Add anyway"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
