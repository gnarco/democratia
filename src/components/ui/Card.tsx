'use client'

import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  title?: string
  description?: string
  footer?: ReactNode
  className?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
  hover?: boolean
  onClick?: () => void
}

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
}

export function Card({
  children,
  title,
  description,
  footer,
  className = '',
  padding = 'md',
  hover = false,
  onClick,
}: CardProps) {
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`
        bg-slate-800 rounded-xl border border-slate-700
        ${hover ? 'hover:border-slate-600 transition-colors' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {(title || description) && (
        <div className={`${paddings[padding]} border-b border-slate-700`}>
          {title && (
            <h3 className="text-lg font-semibold text-white">{title}</h3>
          )}
          {description && (
            <p className="mt-1 text-sm text-slate-400">{description}</p>
          )}
        </div>
      )}
      <div className={paddings[padding]}>{children}</div>
      {footer && (
        <div className={`${paddings[padding]} border-t border-slate-700 bg-slate-800/50`}>
          {footer}
        </div>
      )}
    </div>
  )
}
