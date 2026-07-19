import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import Spinner from '../../components/common/Spinner';
import useFetch from '../../hooks/useFetch';
import useDebounce from '../../hooks/useDebounce';
import repairService from '../../services/repairService';
import technicianService from '../../services/technicianService';

const STATUS_OPTIONS = ['', 'Submitted', 'Accepted', 'Assigned', 'Diagnosing', 'Repairing', 'Quality Check', 'Completed', 'Delivered', 'Cancelled'];
const PRIORITY_OPTIONS = ['', 'Low', 'Medium', 'High', 'Urgent'];

const AdminRepairs = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('-createdAt');
  const debouncedSearch = useDebounce(search);

  const [assignModal, setAssignModal] = useState(null); // repair object
  const [selectedTechnician, setSelectedTechnician] = useState('');
  const [assigning, setAssigning] = useState(false);

  const { data, loading, refetch } = useFetch(async () => {
    const { data } = await repairService.getAll({
      page,
      limit: 10,
      sort,
      status: status || undefined,
      priority: priority || undefined,
      search: debouncedSearch || undefined,
    });
    return data;
  }, [page, sort, status, priority, debouncedSearch]);

  const { data: technicians } = useFetch(async () => {
    const { data } = await technicianService.getAll({ limit: 100, isAvailable: true });
    return data.data;
  }, []);

  const openAssignModal = (repair) => {
    setAssignModal(repair);
    setSelectedTechnician('');
  };

  const handleAssign = async () => {
    if (!selectedTechnician) return toast.error('Please select a technician');
    setAssigning(true);
    try {
      await repairService.assignTechnician(assignModal._id, selectedTechnician);
      toast.success('Technician assigned successfully');
      setAssignModal(null);
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to assign technician');
    } finally {
      setAssigning(false);
    }
  };

  const columns = [
    { key: 'ticketNumber', label: 'Ticket #', sortable: true },
    { key: 'customerName', label: 'Customer' },
    { key: 'device', label: 'Device', render: (r) => `${r.brand} ${r.model}` },
    { key: 'priority', label: 'Priority' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'technician',
      label: 'Technician',
      render: (r) => r.assignedTechnician?.user?.name || <span className="text-dark/40">Unassigned</span>,
    },
    {
      key: 'actions',
      label: '',
      render: (r) => (
        <div className="flex items-center gap-3">
          <Link to={`/admin/repairs/${r._id}`} className="text-primary font-semibold text-xs hover:underline">
            View
          </Link>
          <button onClick={() => openAssignModal(r)} className="text-secondary font-semibold text-xs hover:underline">
            {r.assignedTechnician ? 'Reassign' : 'Assign'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="Repair Requests" subtitle="Manage all repair requests across the system">
      <DataTable
        columns={columns}
        rows={data?.data || []}
        loading={loading}
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Search ticket, customer, brand..."
        sort={sort}
        onSortChange={setSort}
        page={data?.meta?.page || page}
        totalPages={data?.meta?.totalPages || 1}
        onPageChange={setPage}
        emptyTitle="No repair requests found"
        filters={
          <>
            <select className="input-field !py-2 text-sm w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s || 'All Statuses'}</option>
              ))}
            </select>
            <select className="input-field !py-2 text-sm w-auto" value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }}>
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p} value={p}>{p || 'All Priorities'}</option>
              ))}
            </select>
          </>
        }
      />

      <Modal open={!!assignModal} onClose={() => setAssignModal(null)} title={`Assign Technician - ${assignModal?.ticketNumber}`}>
        <div className="space-y-4">
          <select className="input-field" value={selectedTechnician} onChange={(e) => setSelectedTechnician(e.target.value)}>
            <option value="">Select a technician...</option>
            {(technicians || []).map((t) => (
              <option key={t._id} value={t._id}>
                {t.user?.name} ({t.specialization?.join(', ') || 'General'})
              </option>
            ))}
          </select>
          <button onClick={handleAssign} disabled={assigning} className="btn-primary w-full">
            {assigning ? <Spinner size={18} /> : 'Confirm Assignment'}
          </button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminRepairs;
