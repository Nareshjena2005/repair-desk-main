import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Download } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import useFetch from '../../hooks/useFetch';
import invoiceService from '../../services/invoiceService';

const STATUS_OPTIONS = ['', 'Unpaid', 'Paid', 'Refunded'];

const AdminInvoices = () => {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('-createdAt');

  const { data, loading, refetch } = useFetch(async () => {
    const { data } = await invoiceService.getAll({ page, limit: 10, sort, status: status || undefined });
    return data;
  }, [page, sort, status]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await invoiceService.updateStatus(id, newStatus);
      toast.success('Invoice status updated');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update invoice');
    }
  };

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice #', sortable: true },
    { key: 'customer', label: 'Customer', render: (r) => r.customer?.name },
    { key: 'device', label: 'Device', render: (r) => (r.repairRequest ? `${r.repairRequest.brand} ${r.repairRequest.model}` : '—') },
    { key: 'grandTotal', label: 'Amount', render: (r) => `$${r.grandTotal.toFixed(2)}` },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'issuedDate', label: 'Issued', sortable: true, render: (r) => new Date(r.issuedDate).toLocaleDateString() },
    {
      key: 'actions',
      label: '',
      render: (r) => (
        <div className="flex items-center gap-3">
          {r.status !== 'Paid' && (
            <button onClick={() => handleStatusChange(r._id, 'Paid')} className="text-status-completed font-semibold text-xs hover:underline">
              Mark Paid
            </button>
          )}
          <button
            onClick={() => invoiceService.downloadPdf(r._id, `${r.invoiceNumber}.pdf`)}
            className="text-primary font-semibold text-xs hover:underline flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="Invoices" subtitle="Track and manage generated invoices">
      <DataTable
        columns={columns}
        rows={data?.data || []}
        loading={loading}
        sort={sort}
        onSortChange={setSort}
        page={data?.meta?.page || page}
        totalPages={data?.meta?.totalPages || 1}
        onPageChange={setPage}
        emptyTitle="No invoices generated yet"
        filters={
          <select className="input-field !py-2 text-sm w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s || 'All Statuses'}</option>
            ))}
          </select>
        }
      />
    </DashboardLayout>
  );
};

export default AdminInvoices;
