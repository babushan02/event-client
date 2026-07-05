import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function Page() {
  return (
    <div className="flex min-h-[calc(100svh-3.5rem)] items-center justify-center p-6">
      <div className="flex max-w-lg flex-col items-center gap-4 text-center">
        <h1 className="text-3xl font-semibold">Event Scheduler</h1>
        <p className="text-muted-foreground">
          Browse the multi-track schedule, search sessions by speaker, and build your own
          personal agenda &mdash; saved to your account, not your browser.
        </p>
        <div className="mt-2 flex gap-3">
          <Button nativeButton={false} render={<Link href="/schedule" />}>
            Browse Schedule
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/auth/register" />}>
            Create Account
          </Button>
        </div>
      </div>
    </div>
  )
}
