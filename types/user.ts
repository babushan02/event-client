export type UserRole = "admin" | "organizer" | "attendee"

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  created_at: string | null
}
