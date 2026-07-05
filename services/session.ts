import { apiClient } from "@/lib/api-client"
import type { Session, SessionFormValues } from "@/types/session"

export interface SessionFilters {
  trackId?: number
  speaker?: string
  sort?: "time" | "track"
}

export async function getSessions(filters: SessionFilters = {}): Promise<Session[]> {
  const params: Record<string, string | number> = {}
  if (filters.trackId) params.track_id = filters.trackId
  if (filters.speaker) params.speaker = filters.speaker
  if (filters.sort) params.sort = filters.sort

  const { data } = await apiClient.get<{ sessions: Session[] }>("/api/sessions", { params })
  return data.sessions
}

export async function getSession(id: number): Promise<Session> {
  const { data } = await apiClient.get<{ session: Session }>(`/api/sessions/${id}`)
  return data.session
}

export async function createSession(values: SessionFormValues): Promise<Session> {
  const { data } = await apiClient.post<{ session: Session }>("/api/sessions", values)
  return data.session
}

export async function updateSession(id: number, values: Partial<SessionFormValues>): Promise<Session> {
  const { data } = await apiClient.put<{ session: Session }>(`/api/sessions/${id}`, values)
  return data.session
}

export async function deleteSession(id: number): Promise<void> {
  await apiClient.delete(`/api/sessions/${id}`)
}

export async function getPopularSessions(): Promise<Session[]> {
  const { data } = await apiClient.get<{ sessions: Session[] }>("/api/sessions/popular")
  return data.sessions
}
