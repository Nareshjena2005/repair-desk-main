import React from 'react';

const STATUS_STYLES = {
  Submitted: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  Accepted: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  Assigned: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  Diagnosing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  Repairing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  'Quality Check': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  Completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  Delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  Cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  Paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  Unpaid: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  Refunded: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
      STATUS_STYLES[status] || 'bg-gray-100 text-gray-700'
    }`}
  >
    {status}
  </span>
);

export default StatusBadge;
