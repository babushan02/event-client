import { AuthenticatedRoute } from "@/components/auth-guard"

export default function AttendeeLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedRoute roles={["attendee"]}>{children}</AuthenticatedRoute>
}
