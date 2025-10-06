import React from 'react'
import css from './index.module.scss'

interface TableProps {
  columns: {
    key: string
    title: string
    render?: (value: any, row: any) => React.ReactNode
    width?: string
  }[]
  data: any[]
  loading?: boolean
  error?: string
  emptyMessage?: string
}

export const Table = ({ columns, data, loading = false, error, emptyMessage = 'No data available' }: TableProps) => {
  if (loading && data.length === 0) {
    return <div className={css.loading}>Loading...</div>
  }

  if (error) {
    return <div className={css.error}>Error: {error}</div>
  }

  if (!data || data.length === 0) {
    return <div className={css.empty}>{emptyMessage}</div>
  }

  return (
    <table className={css.table}>
      <thead className={css.header}>
        <tr>
          {columns.map((column) => (
            <th key={column.key} className={css.headerCell} style={{ width: column.width }}>
              {column.title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, index) => (
          <tr key={`${row.id}-${index}`} className={css.row}>
            {columns.map((column) => (
              <td key={column.key}>{column.render ? column.render(row[column.key], row) : row[column.key] || '-'}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
