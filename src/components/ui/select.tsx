import React from 'react'
import clsx from 'clsx'

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options?: Array<{ value: string; label: string }>
}

export const Select: React.FC<SelectProps> = ({ label, error, options, className, children, ...props }) => (
  <div className="flex flex-col">
    {label && <label className="text-sm font-medium text-slate-900 mb-2">{label}</label>}
    <select className={clsx('rounded-md border border-slate-200 px-3 py-2 bg-white text-slate-900 focus:ring-2 focus:ring-sky-500', className)} {...props}>
      {options?.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
      {children}
    </select>
    {error && <span className="text-xs text-red-600 mt-1">{error}</span>}
  </div>
)

export default Select
