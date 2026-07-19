import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import useFetch from '../../hooks/useFetch';
import useDebounce from '../../hooks/useDebounce';
import repairService from '../../services/repairService';

const STATUS_OPTIONS = ['', 'Submitted', 'Accepted', 'Assigned', 'Diagnosing', 'Repairing', 'Quality Check', 'Completed', 'Delivered', 'Cancelled'];

const MyRequests = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('-createdAt');
  const debouncedSearch = useDebounce(search);

  const { data, loading } = useFetch(async () => {
    const { data } = await repairService.getMyRequests({ page, limit: 10, sort, status: status || undefined });
    return data;
  }, [page, sort, status]);

  const rows = data?.data || [];
  const filteredRows = debouncedSearch
    ? rows.filter((r) => `${r.brand} ${r.model} ${r.ticketNumber}`.toLowerCase().includes(debouncedSearch.toLowerCase()))
    : rows;

  const columns = [
    { key: 'ticketNumber', label: 'Ticket #', sortable: true },
    {
      key: 'device',
      label: 'Device',
      render: (r) => (
        <div>
          <p className="font-medium">{r.brand} {r.model}</p>
          <p className="text-xs text-dark/50">{r.deviceType}</p>
        </div>
      ),
    },
    { key: 'priority', label: 'Priority' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'createdAt', label: 'Submitted', sortable: true, render: (r) => new Date(r.createdAt).toLocaleDateString() },
    {
      key: 'actions',
      label: '',
      render: (r) => (
        <Link to={`/customer/my-requests/${r._id}`} className="text-primary font-semibold text-xs hover:underline">
          View Details
        </Link>
      ),
    },
  ];

  return (
    <DashboardLayout title="My Requests" subtitle="All your submitted repair requests">
      <DataTable
        columns={columns}
        rows={filteredRows}
        loading={loading}
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Search by ticket, brand, model..."
        sort={sort}
        onSortChange={setSort}
        page={data?.meta?.page || page}
        totalPages={data?.meta?.totalPages || 1}
        onPageChange={setPage}
        emptyTitle="No repair requests found"
        emptyDescription="Submit a new request to see it listed here."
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

export default MyRequests;
