import { useCallback, useState } from 'react'
import { JobHistory } from './components/JobHistory'
import { JobQueue } from './components/JobQueue'
import { PromptForm } from './components/PromptForm'
import { useJobHistory } from './hooks/useJobHistory'
import type { Job } from './types'

export default function App() {
  const [activeJobIds, setActiveJobIds] = useState<string[]>([])
  const { jobs, refresh } = useJobHistory()

  const handleJobCreated = useCallback((jobId: string) => {
    setActiveJobIds((prev) => [jobId, ...prev])
    refresh()
  }, [refresh])

  const handleJobComplete = useCallback((_job: Job) => {
    refresh()
  }, [refresh])

  // History excludes jobs currently shown in the active queue
  const historyJobs = jobs.filter((j) => !activeJobIds.includes(j.id))

  return (
    <div className="min-h-screen bg-dark-900 text-gray-100">
      <header className="border-b border-dark-700 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <span className="text-2xl">🎬</span>
          <div>
            <h1 className="text-lg font-bold text-white">ViewModelLocal</h1>
            <p className="text-xs text-gray-400">Local AI video generation · CogVideoX-2B</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <section>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
            New Generation
          </h2>
          <PromptForm onJobCreated={handleJobCreated} />
        </section>

        <JobQueue jobIds={activeJobIds} onJobComplete={handleJobComplete} />

        <JobHistory jobs={historyJobs} />
      </main>
    </div>
  )
}
