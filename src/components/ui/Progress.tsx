'use client'

interface ProgressProps {
  value: number
  max?: number
  showPercentage?: boolean
  size?: 'sm' | 'md' | 'lg'
  color?: 'blue' | 'green' | 'red' | 'orange'
  label?: string
}

const sizes = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
}

const colors = {
  blue: 'bg-bleu-500',
  green: 'bg-green-500',
  red: 'bg-rouge-500',
  orange: 'bg-orange-500',
}

export function Progress({
  value,
  max = 100,
  showPercentage = false,
  size = 'md',
  color = 'blue',
  label,
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && (
            <span className="text-sm font-medium text-slate-200">{label}</span>
          )}
          {showPercentage && (
            <span className="text-sm text-slate-400">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div className={`w-full bg-slate-700 rounded-full overflow-hidden ${sizes[size]}`}>
        <div
          className={`${sizes[size]} ${colors[color]} rounded-full transition-all duration-300 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
