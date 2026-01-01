import React from 'react'
import clsx from 'clsx'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export const Input: React.FC<InputProps> = ({ label, className, ...props }) => {
  return (
    <div className={clsx('flex flex-col', className)}>
      {label && <label className="text-sm text-slate-600 mb-1">{label}</label>}
      <input
        className="rounded-md border border-slate-200 px-3 py-2 bg-white text-slate-900 focus:ring-2 focus:ring-sky-500"
        {...props}
      />
    </div>
  )
}

export default Input
