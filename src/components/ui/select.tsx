import React from 'react'
import clsx from 'clsx'

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  helperText?: string
  options?: Array<{ value: string; label: string }>
}

export const Select: React.FC<SelectProps> = ({ label, error, helperText, options, className, children, ...props }) => (
  <div className="flex flex-col">
    {label && (
      <label className="text-xs font-semibold text-brand-black/70 dark:text-brand-white/70 mb-2 uppercase tracking-wider">
        {label}
      </label>
    )}
    <select 
      className={clsx(
        'rounded-lg border transition-all duration-200 px-3.5 py-2 text-sm',
        'bg-brand-white/80 border-brand-black/10 text-brand-black dark:bg-brand-white/5 dark:border-brand-white/10 dark:text-brand-white',
        'hover:border-brand-black/20 dark:hover:border-brand-white/20',
        'focus:outline-none focus:ring-2 focus:ring-brand-orange/50 focus:border-brand-orange/50',
        'cursor-pointer',
        error && 'border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50',
        className
      )} 
      {...props}
    >
      {options?.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
      {children}
    </select>
    {error && <span className="text-xs text-red-600 dark:text-red-400 mt-1.5 font-medium">{error}</span>}
    {helperText && !error && <span className="text-xs text-brand-black/50 dark:text-brand-white/50 mt-1">{helperText}</span>}
  </div>
)

export default Select
