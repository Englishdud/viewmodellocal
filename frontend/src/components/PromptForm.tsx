import { FormEvent, useState } from 'react'
import { submitPrompt } from '../api'

interface PromptFormProps {
  onJobCreated: (jobId: string) => void
  disabled?: boolean
}

export function PromptForm({ onJobCreated, disabled = false }: PromptFormProps) {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!prompt.trim() || loading || disabled) return

    setLoading(true)
    setError(null)
    try {
      const { job_id } = await submitPrompt(prompt.trim())
      onJobCreated(job_id)
      setPrompt('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit prompt')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Describe the video you want to generate…"
        rows={3}
        maxLength={2000}
        disabled={loading}
        className="w-full bg-dark-700 border border-dark-600 rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">{prompt.length} / 2000</span>
        <button
          type="submit"
          disabled={!prompt.trim() || loading || disabled}
          className="px-5 py-2 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
        >
          {loading ? 'Submitting…' : 'Generate'}
        </button>
      </div>
      {error && (
        <p className="text-xs text-red-400">{error}</p>
      )}
    </form>
  )
}
