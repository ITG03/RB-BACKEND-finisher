import React from 'react'
import clsx from 'clsx'

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  striped?: boolean
}

export const Table: React.FC<TableProps> = ({ className, striped, ...props }) => (
  <div className="overflow-x-auto rounded-lg border border-brand-black/10 dark:border-brand-white/10">
    <table className={clsx('w-full text-sm', className)} {...props} />
  </div>
)

export const TableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ className, ...props }) => (
  <thead className={clsx('', className)} {...props} />
)

export const TableHead: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({ className, ...props }) => (
  <th className={clsx(
    'px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider',
    'bg-brand-black/3 dark:bg-brand-white/3',
    'text-brand-black/70 dark:text-brand-white/70',
    'border-b border-brand-black/10 dark:border-brand-white/10',
    className
  )} {...props} />
)

export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ className, ...props }) => (
  <tbody className={clsx('', className)} {...props} />
)

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({ className, ...props }) => (
  <tr className={clsx(
    'border-b border-brand-black/5 dark:border-brand-white/5',
    'hover:bg-brand-black/2 dark:hover:bg-brand-white/2',
    'transition-colors duration-150',
    className
  )} {...props} />
)

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableDataCellElement>> = ({ className, ...props }) => (
  <td className={clsx(
    'px-4 py-3',
    'text-brand-black/80 dark:text-brand-white/80',
    className
  )} {...props} />
)

export const TableFooter: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ className, ...props }) => (
  <tfoot className={clsx(
    'border-t border-brand-black/10 dark:border-brand-white/10',
    'bg-brand-black/2 dark:bg-brand-white/2',
    className
  )} {...props} />
)

export default Table
