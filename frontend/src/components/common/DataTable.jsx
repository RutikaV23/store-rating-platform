export default function DataTable({
  columns,
  data,
  sortBy,
  order,
  onSortChange,
  loading = false,
  emptyMessage = 'No records found.',
  onRowClick,
}) {
  const handleSort = (col) => {
    if (!col.sortable || !onSortChange) return;
    const nextOrder = sortBy === col.key && order === 'asc' ? 'desc' : 'asc';
    onSortChange(col.key, nextOrder);
  };

  const mark = (col) => {
    if (!col.sortable || sortBy !== col.key) return '';
    return order === 'asc' ? ' ▲' : ' ▼';
  };

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={col.sortable ? 'sortable' : ''}
                onClick={() => handleSort(col)}
              >
                {col.label}
                {mark(col)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr>
              <td colSpan={columns.length} className="muted">Loading...</td>
            </tr>
          )}
          {!loading && data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="muted">{emptyMessage}</td>
            </tr>
          )}
          {!loading &&
            data.map((row, index) => (
              <tr
                key={row.id ?? row.userId ?? index}
                className={onRowClick ? 'row-clickable' : ''}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row) : row[col.key] ?? '-'}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
