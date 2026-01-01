import React from 'react'
import clsx from 'clsx'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea: React.FC<TextareaProps> = ({ label, error, className, ...props }) => (
  <div className="flex flex-col">
    {label && <label className="text-sm font-medium text-slate-900 mb-2">{label}</label>}
    <textarea
      className={clsx(
        'rounded-md border border-slate-200 px-3 py-2 bg-white text-slate-900 focus:ring-2 focus:ring-sky-500 resize-none',
        className
      )}
      {...props}
    />
    {error && <span className="text-xs text-red-600 mt-1">{error}</span>}
  </div>
)

export default Textarea
