import React from 'react'
import clsx from 'clsx'

export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  children: React.ReactNode
}

export const Form: React.FC<FormProps> = ({ className, children, ...props }) => (
  <form className={clsx('space-y-5', className)} {...props}>
    {children}
  </form>
)

export interface FormFieldProps {
  label?: string
  error?: string
  helperText?: string
  children: React.ReactNode
  className?: string
  required?: boolean
}

export const FormField: React.FC<FormFieldProps> = ({ label, error, helperText, children, className, required }) => (
  <div className={clsx('flex flex-col', className)}>
    {label && (
      <label className="text-xs font-semibold text-brand-black/70 dark:text-brand-white/70 mb-2 uppercase tracking-wider">
        {label}
        {required && <span className="text-red-600 dark:text-red-400 ml-1">*</span>}
      </label>
    )}
    {children}
    {error && <span className="text-xs text-red-600 dark:text-red-400 mt-1.5 font-medium">{error}</span>}
    {helperText && !error && <span className="text-xs text-brand-black/50 dark:text-brand-white/50 mt-1">{helperText}</span>}
  </div>
)

export const FormGroup: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={clsx('space-y-3', className)}>{children}</div>
)

export default Form
