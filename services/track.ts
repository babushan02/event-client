import { apiClient } from "@/lib/api-client"
import type { Track } from "@/types/track"

export async function getTracks(): Promise<Track[]> {
  const { data } = await apiClient.get<{ tracks: Track[] }>("/api/tracks")
  return data.tracks
}

export async function createTrack(name: string): Promise<Track> {
  const { data } = await apiClient.post<{ track: Track }>("/api/tracks", { name })
  return data.track
}
