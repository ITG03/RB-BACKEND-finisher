import React, { useState, useRef, useEffect } from 'react'
import clsx from 'clsx'
import { useTheme } from '../../contexts/ThemeContext'
import { ChevronDown } from 'lucide-react'

export const Dropdown: React.FC<{ label: React.ReactNode; className?: string; align?: 'left' | 'right' } & React.HTMLAttributes<HTMLDivElement>> = ({ label, className, align = 'right', children }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { isDark } = useTheme()

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={clsx('relative inline-block text-left', className)} ref={dropdownRef}>
      <button 
        type="button" 
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          'inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg transition-all duration-200',
          'bg-transparent text-brand-black/70 hover:text-brand-black hover:bg-brand-black/5',
          'dark:text-brand-white/70 dark:hover:text-brand-white dark:hover:bg-brand-white/5',
          isOpen && (isDark ? 'bg-brand-white/10' : 'bg-brand-black/10')
        )}
      >
        {label}
        <ChevronDown size={14} className={clsx('transition-transform', isOpen && 'rotate-180')} />
      </button>
      
      {isOpen && (
        <div className={clsx(
          'absolute mt-2 w-56 rounded-lg shadow-xl border backdrop-blur-sm z-20 overflow-hidden transition-all duration-150',
          'bg-brand-white/95 border-brand-black/10 dark:bg-brand-black/30 dark:border-brand-white/10',
          align === 'right' ? 'right-0' : 'left-0'
        )}>
          <div className="py-1" onClick={() => setIsOpen(false)}>{children}</div>
        </div>
      )}
    </div>
  )
}

export default Dropdown
