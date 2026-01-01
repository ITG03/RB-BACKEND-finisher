import React from 'react'
import clsx from 'clsx'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'ghost' | 'link'
}

export const Button: React.FC<ButtonProps> = ({ variant = 'default', className, children, ...props }) => {
  const base = 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2'
  const variants: Record<string, string> = {
    default: 'bg-sky-600 text-white hover:bg-sky-700 px-3 py-1.5',
    ghost: 'bg-transparent text-slate-900 hover:bg-slate-100 px-2 py-1',
    link: 'bg-transparent text-sky-600 underline px-0 py-0'
  }
  return (
    <button className={clsx(base, variants[variant], className)} {...props}>
      {children}
    </button>
  )
}

export default Button
