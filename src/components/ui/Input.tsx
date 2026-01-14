'use client'

import { forwardRef, InputHTMLAttributes } from 'react'
import { AlertCircle } from 'lucide-react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className = '', id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-slate-200 mb-1.5"
          >
            {label}
            {props.required && <span className="text-rouge-400 ml-1">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`
            w-full px-4 py-2.5 rounded-lg
            bg-slate-800 border
            text-white placeholder-slate-400
            transition-colors duration-200
            focus:outline-none focus:ring-2 focus:ring-bleu-500/50
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? 'border-rouge-500 focus:border-rouge-500' : 'border-slate-600 focus:border-bleu-500'}
            ${className}
          `}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-sm text-rouge-400 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {error}
          </p>
        )}
        {hint && !error && (
          <p className="mt-1.5 text-sm text-slate-400">{hint}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
