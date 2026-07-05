import { AuthenticatedRoute } from "@/components/auth-guard"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedRoute roles={["admin", "organizer"]}>{children}</AuthenticatedRoute>
}
