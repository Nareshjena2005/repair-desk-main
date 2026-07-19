import React from 'react';
import { ChevronLeft, ChevronRight, Search, ArrowUpDown } from 'lucide-react';
import TableSkeleton from '../common/LoadingSkeleton';
import EmptyState from '../common/EmptyState';

/**
 * columns: [{ key, label, sortable, render(row) }]
 */
const DataTable = ({
  columns,
  rows = [],
  loading = false,
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  sort,
  onSortChange,
  page = 1,
  totalPages = 1,
  onPageChange,
  filters,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filters.',
}) => {
  const handleSort = (key) => {
    if (!onSortChange) return;
    const isDesc = sort === `-${key}`;
    onSortChange(isDesc ? key : `-${key}`);
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center gap-3 p-4 border-b border-black/5 dark:border-white/10">
        {onSearchChange && (
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="input-field pl-9"
            />
          </div>
        )}
        {filters && <div className="flex flex-wrap gap-2">{filters}</div>}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-dark/50 dark:text-cream/50 border-b border-black/5 dark:border-white/10">
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3 font-semibold whitespace-nowrap">
                  {col.sortable ? (
                    <button className="flex items-center gap-1 hover:text-primary" onClick={() => handleSort(col.key)}>
                      {col.label}
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5 dark:divide-white/5">
            {loading ? (
              <TableSkeleton rows={6} columns={columns.length} />
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState title={emptyTitle} description={emptyDescription} />
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr key={row._id || i} className="hover:bg-cream/60 dark:hover:bg-white/5 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5 align-middle whitespace-nowrap">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {onPageChange && totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-black/5 dark:border-white/10 text-sm">
          <span className="text-dark/60 dark:text-cream/60">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="p-2 rounded-lg border border-black/10 dark:border-white/10 disabled:opacity-40 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="p-2 rounded-lg border border-black/10 dark:border-white/10 disabled:opacity-40 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
