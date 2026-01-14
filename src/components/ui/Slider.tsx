'use client'

import { useCallback } from 'react'

interface SliderProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  formatValue?: (value: number) => string
  showValue?: boolean
  disabled?: boolean
  colorScale?: boolean // true = red-yellow-green based on value
  size?: 'sm' | 'md'
}

export function Slider({
  value,
  onChange,
  min = -50,
  max = 50,
  step = 1,
  label,
  formatValue = (v) => `${v > 0 ? '+' : ''}${v}%`,
  showValue = true,
  disabled = false,
  colorScale = false,
  size = 'md',
}: SliderProps) {
  const isSmall = size === 'sm'
  const percentage = ((value - min) / (max - min)) * 100

  const getColor = useCallback(() => {
    if (!colorScale) return 'bg-bleu-500'
    if (value < 0) return 'bg-rouge-500'
    if (value > 0) return 'bg-green-500'
    return 'bg-slate-400'
  }, [colorScale, value])

  const getTextColor = useCallback(() => {
    if (!colorScale) return 'text-bleu-400'
    if (value < 0) return 'text-rouge-400'
    if (value > 0) return 'text-green-400'
    return 'text-slate-400'
  }, [colorScale, value])

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className={`flex justify-between items-center ${isSmall ? 'mb-1' : 'mb-2'}`}>
          {label && (
            <span className={`${isSmall ? 'text-xs' : 'text-sm'} font-medium text-slate-200`}>{label}</span>
          )}
          {showValue && (
            <span className={`${isSmall ? 'text-xs' : 'text-sm'} font-bold ${getTextColor()}`}>
              {formatValue(value)}
            </span>
          )}
        </div>
      )}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          disabled={disabled}
          className={`
            w-full appearance-none cursor-pointer
            bg-slate-700 rounded-full
            disabled:opacity-50 disabled:cursor-not-allowed
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-white
            [&::-webkit-slider-thumb]:shadow-md
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-bleu-500
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-white
            [&::-moz-range-thumb]:shadow-md
            [&::-moz-range-thumb]:cursor-pointer
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-bleu-500
            ${isSmall
              ? 'h-1.5 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3'
              : 'h-2 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4'
            }
          `}
          style={{
            background: `linear-gradient(to right, ${colorScale ? (value < 0 ? '#ef4444' : '#22c55e') : '#3b82f6'} 0%, ${colorScale ? (value < 0 ? '#ef4444' : '#22c55e') : '#3b82f6'} ${percentage}%, #334155 ${percentage}%, #334155 100%)`,
          }}
        />
        {/* Zero indicator for colorScale mode */}
        {colorScale && min < 0 && max > 0 && (
          <div
            className={`absolute top-0 w-px bg-slate-400 ${isSmall ? 'h-1.5' : 'h-2'}`}
            style={{ left: `${((0 - min) / (max - min)) * 100}%` }}
          />
        )}
      </div>
      <div className={`flex justify-between mt-1 text-slate-500 ${isSmall ? 'text-[10px]' : 'text-xs'}`}>
        <span>{min}</span>
        {colorScale && min < 0 && max > 0 && <span>0</span>}
        <span>{max}</span>
      </div>
    </div>
  )
}
