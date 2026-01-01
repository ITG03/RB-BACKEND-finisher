import React from 'react'
import clsx from 'clsx'

export const Dropdown: React.FC<{ label: React.ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>> = ({ label, className, children }) => {
  return (
    <div className={clsx('relative inline-block text-left', className)}>
      <div>
        <button type="button" className="inline-flex justify-center w-full rounded-md px-3 py-1.5 bg-transparent text-sm font-medium text-slate-700 hover:bg-slate-100">
          {label}
        </button>
      </div>
      <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-20">
        <div className="py-1">{children}</div>
      </div>
    </div>
  )
}

export default Dropdown
