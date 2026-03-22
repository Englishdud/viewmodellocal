import type { Job } from '../types'
import { JobCard } from './JobCard'

interface JobQueueProps {
  jobIds: string[]
  onJobComplete: (job: Job) => void
}

export function JobQueue({ jobIds, onJobComplete }: JobQueueProps) {
  if (jobIds.length === 0) return null

  return (
    <section>
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
        Active Jobs
      </h2>
      <div className="space-y-3">
        {jobIds.map((id) => (
          <JobCard key={id} jobId={id} onComplete={onJobComplete} />
        ))}
      </div>
    </section>
  )
}
