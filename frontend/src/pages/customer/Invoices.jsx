import React, { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import useFetch from '../../hooks/useFetch';
import invoiceService from '../../services/invoiceService';
import { Download } from 'lucide-react';

const CustomerInvoices = () => {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('-createdAt');

  const { data, loading } = useFetch(async () => {
    const { data } = await invoiceService.getMyInvoices({ page, limit: 10, sort });
    return data;
  }, [page, sort]);

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice #', sortable: true },
    {
      key: 'device',
      label: 'Device',
      render: (r) => (r.repairRequest ? `${r.repairRequest.brand} ${r.repairRequest.model}` : '—'),
    },
    { key: 'grandTotal', label: 'Amount', render: (r) => `$${r.grandTotal.toFixed(2)}` },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'issuedDate', label: 'Issued', render: (r) => new Date(r.issuedDate).toLocaleDateString() },
    {
      key: 'actions',
      label: '',
      render: (r) => (
        <button
          onClick={() => invoiceService.downloadPdf(r._id, `${r.invoiceNumber}.pdf`)}
          className="text-primary font-semibold text-xs hover:underline flex items-center gap-1"
        >
          <Download className="w-3.5 h-3.5" /> PDF
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout title="Invoices" subtitle="Download invoices for your completed repairs">
      <DataTable
        columns={columns}
        rows={data?.data || []}
        loading={loading}
        sort={sort}
        onSortChange={setSort}
        page={data?.meta?.page || page}
        totalPages={data?.meta?.totalPages || 1}
        onPageChange={setPage}
        emptyTitle="No invoices yet"
        emptyDescription="Invoices will appear here once a repair is billed."
      />
    </DashboardLayout>
  );
};

export default CustomerInvoices;
