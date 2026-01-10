import React from 'react'
import clsx from 'clsx'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean
}

export const Card: React.FC<CardProps> = ({ hover = true, className, children, ...props }) => {
  return (
    <div className={clsx(
      'rounded-xl border transition-all duration-200 p-4 backdrop-blur-sm',
      'bg-brand-white/95 border-brand-black/5 dark:bg-brand-black/30 dark:border-brand-white/10',
      hover && 'hover:shadow-md hover:border-brand-black/10 dark:hover:border-brand-white/20',
      className
    )} {...props}>
      {children}
    </div>
  )
}

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={clsx('mb-4 pb-3 border-b border-brand-black/5 dark:border-brand-white/10', className)} {...props} />
)

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, ...props }) => (
  <h2 className={clsx('text-lg font-bold text-brand-black dark:text-brand-white', className)} {...props} />
)

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ className, ...props }) => (
  <p className={clsx('text-xs text-brand-black/60 dark:text-brand-white/60', className)} {...props} />
)

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={clsx('', className)} {...props} />
)

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={clsx('mt-4 pt-3 border-t border-brand-black/5 dark:border-brand-white/10 flex gap-2', className)} {...props} />
)

export default Card
