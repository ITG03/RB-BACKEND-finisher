import React from 'react'
import clsx from 'clsx'
import { AlertCircle, CheckCircle, AlertTriangle, Info } from 'lucide-react'

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'destructive' | 'success' | 'warning' | 'info'
  title?: string
  onClose?: () => void
}

export const Alert: React.FC<AlertProps> = ({ variant = 'default', title, onClose, className, children, ...props }) => {
  const variants: Record<string, { bg: string; border: string; text: string; icon: React.ReactNode }> = {
    default: {
      bg: 'bg-brand-black/5 dark:bg-brand-white/5',
      border: 'border-brand-black/10 dark:border-brand-white/10',
      text: 'text-brand-black dark:text-brand-white',
      icon: <Info size={16} className="flex-shrink-0" />
    },
    destructive: {
      bg: 'bg-red-500/10 dark:bg-red-500/10',
      border: 'border-red-500/20 dark:border-red-500/20',
      text: 'text-red-700 dark:text-red-400',
      icon: <AlertCircle size={16} className="flex-shrink-0" />
    },
    success: {
      bg: 'bg-green-500/10 dark:bg-green-500/10',
      border: 'border-green-500/20 dark:border-green-500/20',
      text: 'text-green-700 dark:text-green-400',
      icon: <CheckCircle size={16} className="flex-shrink-0" />
    },
    warning: {
      bg: 'bg-brand-orange/10 dark:bg-brand-orange/10',
      border: 'border-brand-orange/20 dark:border-brand-orange/20',
      text: 'text-brand-orange dark:text-brand-orange',
      icon: <AlertTriangle size={16} className="flex-shrink-0" />
    },
    info: {
      bg: 'bg-blue-500/10 dark:bg-blue-500/10',
      border: 'border-blue-500/20 dark:border-blue-500/20',
      text: 'text-blue-700 dark:text-blue-400',
      icon: <Info size={16} className="flex-shrink-0" />
    },
  }
  
  const config = variants[variant]
  
  return (
    <div className={clsx(
      'rounded-lg border transition-all duration-200 px-4 py-3 flex gap-3',
      config.bg,
      config.border,
      config.text,
      className
    )} {...props}>
      <div className="flex-shrink-0 mt-0.5">
        {config.icon}
      </div>
      <div className="flex-1 text-sm">
        {title && <p className="font-semibold mb-1">{title}</p>}
        {children}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity"
          type="button"
        >
          ✕
        </button>
      )}
    </div>
  )
}

export default Alert
