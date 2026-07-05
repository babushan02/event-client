import { apiClient } from "@/lib/api-client"
import type { Session } from "@/types/session"

export async function getMyAgenda(): Promise<Session[]> {
  const { data } = await apiClient.get<{ agenda: Session[] }>("/api/agenda/me")
  return data.agenda
}

export async function addToAgenda(sessionId: number, force = false) {
  const { data } = await apiClient.post<{ message: string; had_clash: boolean }>("/api/agenda", {
    session_id: sessionId,
    force,
  })
  return data
}

export async function removeFromAgenda(sessionId: number): Promise<void> {
  await apiClient.delete(`/api/agenda/${sessionId}`)
}

export async function exportAgenda(format: "csv" | "pdf"): Promise<Blob> {
  const { data } = await apiClient.get(`/api/agenda/export`, {
    params: { format },
    responseType: "blob",
  })
  return data
}
