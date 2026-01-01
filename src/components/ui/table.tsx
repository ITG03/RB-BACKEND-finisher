import React from 'react'
import clsx from 'clsx'

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  striped?: boolean
}

export const Table: React.FC<TableProps> = ({ className, striped, ...props }) => (
  <div className="overflow-x-auto">
    <table className={clsx('w-full text-sm', className)} {...props} />
  </div>
)

export const TableHead: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({ className, ...props }) => (
  <th className={clsx('px-4 py-2 bg-slate-100 text-left font-semibold text-slate-900 border-b', className)} {...props} />
)

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({ className, ...props }) => (
  <tr className={clsx('border-b hover:bg-slate-50', className)} {...props} />
)

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableDataCellElement>> = ({ className, ...props }) => (
  <td className={clsx('px-4 py-3 text-slate-700', className)} {...props} />
)

export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ className, ...props }) => (
  <tbody className={clsx('', className)} {...props} />
)

export default Table
