import React from 'react'
import clsx from 'clsx'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'success'
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'default', className, children, ...props }) => {
  const variants: Record<string, string> = {
    default: 'bg-sky-100 text-sky-900',
    secondary: 'bg-slate-200 text-slate-900',
    destructive: 'bg-red-100 text-red-900',
    success: 'bg-green-100 text-green-900',
  }
  return (
    <span className={clsx('px-2 py-1 rounded-full text-xs font-semibold', variants[variant], className)} {...props}>
      {children}
    </span>
  )
}

export default Badge
