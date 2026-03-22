import { useJobPoller } from '../hooks/useJobPoller'
import type { Job } from '../types'
import { DownloadButton } from './DownloadButton'
import { ProgressBar } from './ProgressBar'
import { StatusBadge } from './StatusBadge'
import { VideoPlayer } from './VideoPlayer'

interface JobCardProps {
  jobId: string
  compact?: boolean
  onComplete?: (job: Job) => void
}

function formatEta(seconds: number | null): string {
  if (!seconds) return ''
  if (seconds < 60) return `~${seconds}s remaining`
  const mins = Math.ceil(seconds / 60)
  return `~${mins} min remaining`
}

export function JobCard({ jobId, compact = false, onComplete }: JobCardProps) {
  const job = useJobPoller(jobId)

  if (!job) {
    return (
      <div className="bg-dark-700 rounded-xl p-4 animate-pulse">
        <div className="h-4 bg-dark-600 rounded w-3/4 mb-2" />
        <div className="h-2 bg-dark-600 rounded w-1/4" />
      </div>
    )
  }

  // Notify parent when job completes
  if ((job.status === 'done' || job.status === 'failed') && onComplete) {
    onComplete(job)
  }

  const truncatedPrompt =
    job.prompt.length > 120 ? job.prompt.slice(0, 120) + '…' : job.prompt

  return (
    <div className="bg-dark-700 rounded-xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-gray-200 leading-snug flex-1">{truncatedPrompt}</p>
        <StatusBadge status={job.status} />
      </div>

      {!compact && (
        <>
          <ProgressBar value={job.progress} />
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>
              {job.status === 'generating'
                ? `Clip ${job.clip_count} / 5`
                : job.status === 'stitching'
                ? 'Stitching clips…'
                : job.status === 'done'
                ? job.duration != null
                  ? `${job.duration.toFixed(1)}s video`
                  : 'Complete'
                : job.status === 'failed'
                ? 'Generation failed'
                : 'Waiting…'}
            </span>
            {job.estimated_seconds_remaining != null &&
              job.status !== 'done' &&
              job.status !== 'failed' && (
                <span>{formatEta(job.estimated_seconds_remaining)}</span>
              )}
          </div>
        </>
      )}

      {job.status === 'failed' && job.error && (
        <p className="text-xs text-red-400 bg-red-950 rounded p-2">{job.error}</p>
      )}

      {job.status === 'done' && job.output_url && (
        <div className="space-y-2">
          <VideoPlayer url={job.output_url} />
          <div className="flex justify-end">
            <DownloadButton url={job.output_url} jobId={job.id} />
          </div>
        </div>
      )}

      {compact && job.status === 'done' && job.thumbnail_url && !job.output_url && (
        <img
          src={job.thumbnail_url}
          alt="thumbnail"
          className="w-full rounded-lg mt-2 max-h-40 object-cover"
        />
      )}

      <p className="text-xs text-gray-500">
        Updated {new Date(job.updated_at).toLocaleTimeString()}
      </p>
    </div>
  )
}
