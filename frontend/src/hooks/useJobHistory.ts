import { useCallback, useEffect, useState } from 'react'
import { getAllJobs } from '../api'
import type { Job } from '../types'

export function useJobHistory(): { jobs: Job[]; refresh: () => void } {
  const [jobs, setJobs] = useState<Job[]>([])

  const refresh = useCallback(() => {
    getAllJobs()
      .then(({ jobs }) => setJobs(jobs))
      .catch(() => {})
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { jobs, refresh }
}
