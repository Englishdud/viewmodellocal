import { useEffect, useState } from 'react'
import { getJobStatus } from '../api'
import type { Job } from '../types'

const POLL_INTERVAL_MS = 10_000

export function useJobPoller(jobId: string | null): Job | null {
  const [job, setJob] = useState<Job | null>(null)

  useEffect(() => {
    if (!jobId) return

    let cancelled = false

    const poll = async () => {
      try {
        const data = await getJobStatus(jobId)
        if (!cancelled) setJob(data)
      } catch {
        // ignore transient errors; keep polling
      }
    }

    poll()

    const interval = setInterval(() => {
      if (job?.status === 'done' || job?.status === 'failed') {
        clearInterval(interval)
        return
      }
      poll()
    }, POLL_INTERVAL_MS)

    return () => {
      cancelled = true
      clearInterval(interval)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId])

  // Stop polling once terminal state is reached
  useEffect(() => {
    if (job?.status === 'done' || job?.status === 'failed') return
  }, [job?.status])

  return job
}
