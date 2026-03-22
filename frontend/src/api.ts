import type { CreateJobResponse, Job } from './types'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`${res.status} ${res.statusText}: ${text}`)
  }
  return res.json() as Promise<T>
}

export function submitPrompt(prompt: string): Promise<CreateJobResponse> {
  return request<CreateJobResponse>('/generate', {
    method: 'POST',
    body: JSON.stringify({ prompt }),
  })
}

export function getJobStatus(jobId: string): Promise<Job> {
  return request<Job>(`/status/${jobId}`)
}

export function getAllJobs(): Promise<{ jobs: Job[] }> {
  return request<{ jobs: Job[] }>('/jobs')
}
