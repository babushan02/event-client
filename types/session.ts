export interface Session {
  id: number
  title: string
  speaker: string
  track_id: number
  track_name: string | null
  room: string
  start_time: string
  end_time: string
  capacity: number
  attendee_count: number
  is_full: boolean
  created_by?: number
}

export interface SessionFormValues {
  title: string
  speaker: string
  track_id: number
  room: string
  start_time: string
  end_time: string
  capacity: number
}
