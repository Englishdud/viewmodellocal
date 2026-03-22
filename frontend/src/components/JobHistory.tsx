import type { Job } from '../types'
import { JobCard } from './JobCard'

interface JobHistoryProps {
  jobs: Job[]
}

export function JobHistory({ jobs }: JobHistoryProps) {
  if (jobs.length === 0) {
    return (
      <section>
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
          History
        </h2>
        <p className="text-sm text-gray-600 text-center py-8">
          No generations yet. Enter a prompt above to get started.
        </p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
        History
      </h2>
      <div className="space-y-3">
        {jobs.map((job) => (
          <JobCard key={job.id} jobId={job.id} />
        ))}
      </div>
    </section>
  )
}
