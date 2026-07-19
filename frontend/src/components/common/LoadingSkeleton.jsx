import React from 'react';

export const RowSkeleton = ({ columns = 5 }) => (
  <tr className="animate-pulse">
    {Array.from({ length: columns }).map((_, i) => (
      <td key={i} className="px-4 py-4">
        <div className="h-3.5 rounded bg-black/10 dark:bg-white/10" />
      </td>
    ))}
  </tr>
);

export const CardSkeleton = () => (
  <div className="card p-6 animate-pulse space-y-3">
    <div className="h-4 w-1/3 rounded bg-black/10 dark:bg-white/10" />
    <div className="h-8 w-1/2 rounded bg-black/10 dark:bg-white/10" />
  </div>
);

export const TableSkeleton = ({ rows = 5, columns = 5 }) => (
  <>
    {Array.from({ length: rows }).map((_, i) => (
      <RowSkeleton key={i} columns={columns} />
    ))}
  </>
);

export default TableSkeleton;
