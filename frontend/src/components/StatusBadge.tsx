import type { JobStatus } from '../types'

const styles: Record<JobStatus, string> = {
  queued: 'bg-gray-700 text-gray-300',
  generating: 'bg-blue-900 text-blue-300',
  stitching: 'bg-yellow-900 text-yellow-300',
  done: 'bg-green-900 text-green-300',
  failed: 'bg-red-900 text-red-300',
}

const labels: Record<JobStatus, string> = {
  queued: 'Queued',
  generating: 'Generating',
  stitching: 'Stitching',
  done: 'Done',
  failed: 'Failed',
}

interface StatusBadgeProps {
  status: JobStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wide ${styles[status]}`}>
      {labels[status]}
    </span>
  )
}
