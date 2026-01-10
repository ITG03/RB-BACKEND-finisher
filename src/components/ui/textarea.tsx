import React from 'react'
import clsx from 'clsx'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  maxLength?: number
  showCharCount?: boolean
}

export const Textarea: React.FC<TextareaProps> = ({ label, error, maxLength, showCharCount, className, ...props }) => {
  const [charCount, setCharCount] = React.useState(0)
  
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCharCount(e.target.value.length)
    props.onChange?.(e)
  }
  
  return (
    <div className="flex flex-col">
      {label && (
        <label className="text-xs font-semibold text-brand-black/70 dark:text-brand-white/70 mb-2 uppercase tracking-wider">
          {label}
        </label>
      )}
      <textarea
        maxLength={maxLength}
        className={clsx(
          'rounded-lg border transition-all duration-200 px-3.5 py-2 text-sm',
          'bg-brand-white/80 border-brand-black/10 text-brand-black dark:bg-brand-white/5 dark:border-brand-white/10 dark:text-brand-white',
          'placeholder:text-brand-black/40 dark:placeholder:text-brand-white/40',
          'hover:border-brand-black/20 dark:hover:border-brand-white/20',
          'focus:outline-none focus:ring-2 focus:ring-brand-orange/50 focus:border-brand-orange/50',
          'resize-none',
          error && 'border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50',
          className
        )}
        onChange={handleChange}
        {...props}
      />
      <div className="flex justify-between items-center mt-1.5">
        {error && <span className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</span>}
        {showCharCount && maxLength && (
          <span className={clsx('text-xs', charCount > maxLength * 0.9 ? 'text-red-600 dark:text-red-400' : 'text-brand-black/40 dark:text-brand-white/40')}>
            {charCount} / {maxLength}
          </span>
        )}
      </div>
    </div>
  )
}

export default Textarea
