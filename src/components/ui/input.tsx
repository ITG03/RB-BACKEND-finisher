import React from 'react'
import clsx from 'clsx'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input: React.FC<InputProps> = ({ label, error, className, ...props }) => {
  return (
    <div className="flex flex-col">
      {label && (
        <label className="text-xs font-semibold text-brand-black/70 dark:text-brand-white/70 mb-2 uppercase tracking-wider">
          {label}
        </label>
      )}
      <input
        className={clsx(
          'rounded-lg border transition-all duration-200 px-3.5 py-2 text-sm',
          'bg-brand-white/80 border-brand-black/10 text-brand-black dark:bg-brand-white/5 dark:border-brand-white/10 dark:text-brand-white',
          'placeholder:text-brand-black/40 dark:placeholder:text-brand-white/40',
          'hover:border-brand-black/20 dark:hover:border-brand-white/20',
          'focus:outline-none focus:ring-2 focus:ring-brand-orange/50 focus:border-brand-orange/50',
          error && 'border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50',
          className
        )}
        {...props}
      />
      {error && <span className="text-xs text-red-600 dark:text-red-400 mt-1">{error}</span>}
    </div>
  )
}

export default Input
