import React from 'react'
import clsx from 'clsx'

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'destructive' | 'success' | 'warning'
}

export const Alert: React.FC<AlertProps> = ({ variant = 'default', className, children, ...props }) => {
  const variants: Record<string, string> = {
    default: 'bg-slate-100 border border-slate-300 text-slate-900',
    destructive: 'bg-red-100 border border-red-300 text-red-900',
    success: 'bg-green-100 border border-green-300 text-green-900',
    warning: 'bg-yellow-100 border border-yellow-300 text-yellow-900',
  }
  return (
    <div className={clsx('rounded-md px-4 py-3', variants[variant], className)} {...props}>
      {children}
    </div>
  )
}

export default Alert
