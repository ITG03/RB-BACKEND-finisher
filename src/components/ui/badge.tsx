import React from 'react'
import clsx from 'clsx'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline'
  size?: 'sm' | 'md'
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'default', size = 'sm', className, children, ...props }) => {
  const sizes: Record<string, string> = {
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs',
  }
  
  const variants: Record<string, string> = {
    default: 'bg-brand-prussian/15 text-brand-prussian dark:bg-brand-orange/15 dark:text-brand-orange',
    secondary: 'bg-brand-black/10 text-brand-black dark:bg-brand-white/10 dark:text-brand-white',
    destructive: 'bg-red-500/15 text-red-700 dark:bg-red-500/15 dark:text-red-400',
    success: 'bg-green-500/15 text-green-700 dark:bg-green-500/15 dark:text-green-400',
    warning: 'bg-brand-orange/15 text-brand-orange dark:bg-brand-orange/15 dark:text-brand-orange',
    info: 'bg-blue-500/15 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
    outline: 'border border-brand-black/20 text-brand-black dark:border-brand-white/20 dark:text-brand-white',
  }
  
  return (
    <span className={clsx('rounded-full font-semibold transition-colors', sizes[size], variants[variant], className)} {...props}>
      {children}
    </span>
  )
}

export default Badge
