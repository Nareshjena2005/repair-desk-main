import React, { useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import useFetch from '../../hooks/useFetch';
import useDebounce from '../../hooks/useDebounce';
import userService from '../../services/userService';

const AdminCustomers = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('-createdAt');
  const debouncedSearch = useDebounce(search);

  const { data, loading, refetch } = useFetch(async () => {
    const { data } = await userService.getCustomers({ page, limit: 10, sort, search: debouncedSearch || undefined });
    return data;
  }, [page, sort, debouncedSearch]);

  const handleToggleStatus = async (id) => {
    try {
      await userService.toggleStatus(id);
      toast.success('Customer status updated');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer? This cannot be undone.')) return;
    try {
      await userService.delete(id);
      toast.success('Customer deleted');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete customer');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      sortable: true,
      render: (c) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-accent/40 flex items-center justify-center font-semibold text-primary text-xs">
            {c.name[0]}
          </div>
          <span className="font-medium">{c.name}</span>
        </div>
      ),
    },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone', render: (c) => c.phone || '—' },
    {
      key: 'isActive',
      label: 'Status',
      render: (c) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${c.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
          {c.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    { key: 'createdAt', label: 'Joined', sortable: true, render: (c) => new Date(c.createdAt).toLocaleDateString() },
    {
      key: 'actions',
      label: '',
      render: (c) => (
        <div className="flex items-center gap-3">
          <button onClick={() => handleToggleStatus(c._id)} className="text-primary font-semibold text-xs hover:underline">
            {c.isActive ? 'Deactivate' : 'Activate'}
          </button>
          <button onClick={() => handleDelete(c._id)} className="text-red-600 font-semibold text-xs hover:underline">
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="Customers" subtitle="Manage all registered customers">
      <DataTable
        columns={columns}
        rows={data?.data || []}
        loading={loading}
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Search by name or email..."
        sort={sort}
        onSortChange={setSort}
        page={data?.meta?.page || page}
        totalPages={data?.meta?.totalPages || 1}
        onPageChange={setPage}
        emptyTitle="No customers found"
      />
    </DashboardLayout>
  );
};

export default AdminCustomers;
