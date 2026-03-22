interface ProgressBarProps {
  value: number // 0–100
}

export function ProgressBar({ value }: ProgressBarProps) {
  return (
    <div className="w-full h-2 bg-dark-600 rounded-full overflow-hidden">
      <div
        className="h-full bg-accent rounded-full transition-all duration-700 ease-out"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}
