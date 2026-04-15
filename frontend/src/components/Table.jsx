import React, { useState } from 'react';
import '../styles/Table.css';

const Table = ({ 
  columns, 
  data, 
  onSort, 
  sortConfig, 
  onEdit, 
  onDelete,
  onAction,
  loading = false 
}) => {
  const [sortedConfig, setSortedConfig] = useState(sortConfig);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortedConfig?.key === key && sortedConfig?.direction === 'asc') {
      direction = 'desc';
    }
    setSortedConfig({ key, direction });
    if (onSort) {
      onSort(key, direction);
    }
  };

  const getSortIndicator = (columnKey) => {
    if (sortedConfig?.key !== columnKey) return '';
    return sortedConfig?.direction === 'asc' ? ' ↑' : ' ↓';
  };

  if (loading) {
    return <div className="table-loading">Loading...</div>;
  }

  if (data.length === 0) {
    return <div className="table-empty">No data found</div>;
  }

  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable !== false && handleSort(col.key)}
                className={col.sortable !== false ? 'sortable' : ''}
              >
                {col.label}
                {col.sortable !== false && getSortIndicator(col.key)}
              </th>
            ))}
            {(onEdit || onDelete || onAction) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={row.id || idx}>
              {columns.map((col) => (
                <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
              ))}
              {(onEdit || onDelete || onAction) && (
                <td className="actions-cell">
                  {onEdit && (
                    <button onClick={() => onEdit(row)} className="btn-edit">
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button onClick={() => onDelete(row.id)} className="btn-delete">
                      Delete
                    </button>
                  )}
                  {onAction && (
                    <button onClick={() => onAction(row)} className="btn-action">
                      View Details
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;