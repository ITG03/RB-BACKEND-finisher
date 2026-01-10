import React from 'react'
import clsx from 'clsx'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'ghost' | 'outline' | 'link' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
}

export const Button: React.FC<ButtonProps> = ({ variant = 'default', size = 'md', className, children, ...props }) => {
  const base = 'inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-orange/50 focus:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none rounded-lg'
  
  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }
  
  const variants: Record<string, string> = {
    default: 'bg-gradient-to-r from-brand-prussian to-brand-prussian/90 text-brand-white hover:shadow-lg hover:shadow-brand-prussian/20 dark:from-brand-orange dark:to-brand-orange/90 dark:text-brand-black dark:hover:shadow-lg dark:hover:shadow-brand-orange/20',
    ghost: 'bg-transparent text-brand-prussian/70 hover:text-brand-prussian hover:bg-brand-prussian/5 dark:text-brand-white/70 dark:hover:text-brand-white dark:hover:bg-brand-white/5 transition-colors',
    outline: 'border border-brand-prussian/20 text-brand-prussian/70 hover:text-brand-prussian hover:bg-brand-prussian/5 dark:border-brand-white/20 dark:text-brand-white/70 dark:hover:text-brand-white dark:hover:bg-brand-white/5',
    destructive: 'bg-red-500/10 text-red-600 hover:bg-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20',
    link: 'bg-transparent text-brand-orange underline-offset-4 hover:underline'
  }
  
  return (
    <button className={clsx(base, sizes[size], variants[variant], className)} {...props}>
      {children}
    </button>
  )
}

export default Button
