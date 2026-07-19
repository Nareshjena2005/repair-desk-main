import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import useFetch from '../../hooks/useFetch';
import technicianService from '../../services/technicianService';

const STATUS_OPTIONS = ['', 'Assigned', 'Diagnosing', 'Repairing', 'Quality Check', 'Completed', 'Delivered'];

const AssignedRepairs = () => {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('-createdAt');

  const { data, loading } = useFetch(async () => {
    const { data } = await technicianService.getMyRepairs({ page, limit: 10, sort, status: status || undefined });
    return data;
  }, [page, sort, status]);

  const columns = [
    { key: 'ticketNumber', label: 'Ticket #', sortable: true },
    { key: 'customerName', label: 'Customer' },
    {
      key: 'device',
      label: 'Device',
      render: (r) => `${r.brand} ${r.model}`,
    },
    { key: 'priority', label: 'Priority' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: '',
      render: (r) => (
        <Link to={`/technician/assigned-repairs/${r._id}`} className="text-primary font-semibold text-xs hover:underline">
          Manage
        </Link>
      ),
    },
  ];

  return (
    <DashboardLayout title="Assigned Repairs" subtitle="Repairs currently assigned to you">
      <DataTable
        columns={columns}
        rows={data?.data || []}
        loading={loading}
        sort={sort}
        onSortChange={setSort}
        page={data?.meta?.page || page}
        totalPages={data?.meta?.totalPages || 1}
        onPageChange={setPage}
        emptyTitle="No assigned repairs"
        emptyDescription="Repairs assigned to you by an admin will appear here."
        filters={
          <select className="input-field !py-2 text-sm w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s || 'All Statuses'}
              </option>
            ))}
          </select>
        }
      />
    </DashboardLayout>
  );
};

export default AssignedRepairs;
