import type { Session } from "@/types/session"

export interface AgendaClashResponse {
  warning: string
  clashes: Session[]
}
