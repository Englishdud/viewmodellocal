interface DownloadButtonProps {
  url: string
  jobId: string
}

export function DownloadButton({ url, jobId }: DownloadButtonProps) {
  return (
    <a
      href={url}
      download={`viewmodellocal-${jobId}.mp4`}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      Download
    </a>
  )
}
