import { useTranslation } from 'react-i18next'
import { useState } from 'react'

export default function AdminDataTable({ caption, columns, rows, empty, getKey = row => row.id, searchable = true }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const shown = rows.filter(row => columns.map(column => column.render(row)).filter(value => typeof value === 'string' || typeof value === 'number').join(' ').toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  return <>{searchable && <label className="admin-table-search">{t('admin.ui.search')}<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>}<div className="admin-table-scroll" role="region" aria-label={caption} tabIndex={0}>
    <table className="admin-table">
      <caption>{caption}</caption>
      <thead><tr>{columns.map(column => <th key={column.key} scope="col">{column.label}</th>)}</tr></thead>
      <tbody>{shown.map(row => <tr key={getKey(row)}>{columns.map((column, i) => i === 0
        ? <th scope="row" key={column.key}>{column.render(row)}</th>
        : <td key={column.key}>{column.render(row)}</td>)}</tr>)}</tbody>
    </table>
    {!shown.length && <p role="status">{empty || t('admin.ui.empty')}</p>}
  </div></>
}
