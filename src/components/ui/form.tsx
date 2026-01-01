import React from 'react'
import clsx from 'clsx'

export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  children: React.ReactNode
}

export const Form: React.FC<FormProps> = ({ className, children, ...props }) => (
  <form className={clsx('space-y-6', className)} {...props}>
    {children}
  </form>
)

export interface FormFieldProps {
  label?: string
  error?: string
  children: React.ReactNode
  className?: string
}

export const FormField: React.FC<FormFieldProps> = ({ label, error, children, className }) => (
  <div className={clsx('flex flex-col', className)}>
    {label && <label className="text-sm font-medium text-slate-900 mb-2">{label}</label>}
    {children}
    {error && <span className="text-xs text-red-600 mt-1">{error}</span>}
  </div>
)

export default Form
