export type JobStatus = 'queued' | 'generating' | 'stitching' | 'done' | 'failed'

export interface Job {
  id: string
  prompt: string
  status: JobStatus
  progress: number
  clip_count: number
  output_url: string | null
  thumbnail_url: string | null
  error: string | null
  created_at: string
  updated_at: string
  duration: number | null
  estimated_seconds_remaining: number | null
}

export interface CreateJobResponse {
  job_id: string
  status: string
}
