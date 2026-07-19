import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { UserPlus, Star } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/common/Modal';
import Spinner from '../../components/common/Spinner';
import useFetch from '../../hooks/useFetch';
import useDebounce from '../../hooks/useDebounce';
import technicianService from '../../services/technicianService';
import authService from '../../services/authService';

const SPECIALIZATIONS = ['Mobile', 'Laptop', 'Tablet', 'Smartwatch', 'Television', 'Gaming Console', 'Other'];

const emptyForm = { name: '', email: '', password: '', phone: '', specialization: [], experienceYears: 0, employeeId: '', bio: '' };

const AdminTechnicians = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('-createdAt');
  const debouncedSearch = useDebounce(search);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);

  const { data, loading, refetch } = useFetch(async () => {
    const { data } = await technicianService.getAll({ page, limit: 10, sort, search: debouncedSearch || undefined });
    return data;
  }, [page, sort, debouncedSearch]);

  const toggleSpecialization = (spec) => {
    setForm((f) => ({
      ...f,
      specialization: f.specialization.includes(spec) ? f.specialization.filter((s) => s !== spec) : [...f.specialization, spec],
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await authService.registerTechnician(form);
      toast.success('Technician registered successfully');
      setModalOpen(false);
      setForm(emptyForm);
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to register technician');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleAvailability = async (tech) => {
    try {
      await technicianService.update(tech._id, { isAvailable: !tech.isAvailable });
      toast.success('Availability updated');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update availability');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this technician? Their account will be deactivated.')) return;
    try {
      await technicianService.delete(id);
      toast.success('Technician removed');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to remove technician');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Technician',
      render: (t) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-accent/40 flex items-center justify-center font-semibold text-primary text-xs">
            {t.user?.name?.[0] || '?'}
          </div>
          <div>
            <p className="font-medium">{t.user?.name}</p>
            <p className="text-xs text-dark/50">{t.employeeId}</p>
          </div>
        </div>
      ),
    },
    { key: 'email', label: 'Email', render: (t) => t.user?.email },
    { key: 'specialization', label: 'Specialization', render: (t) => t.specialization?.join(', ') || '—' },
    { key: 'experienceYears', label: 'Experience', render: (t) => `${t.experienceYears} yrs` },
    {
      key: 'rating',
      label: 'Rating',
      render: (t) => (
        <span className="flex items-center gap-1">
          <Star className="w-3.5 h-3.5 fill-secondary text-secondary" /> {t.rating?.toFixed(1)}
        </span>
      ),
    },
    {
      key: 'isAvailable',
      label: 'Availability',
      render: (t) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${t.isAvailable ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
          {t.isAvailable ? 'Available' : 'Busy'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (t) => (
        <div className="flex items-center gap-3">
          <button onClick={() => handleToggleAvailability(t)} className="text-primary font-semibold text-xs hover:underline">
            Toggle
          </button>
          <button onClick={() => handleDelete(t._id)} className="text-red-600 font-semibold text-xs hover:underline">
            Remove
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="Technicians" subtitle="Manage repair technicians">
      <div className="flex justify-end mb-4">
        <button onClick={() => setModalOpen(true)} className="btn-primary text-sm">
          <UserPlus className="w-4 h-4" /> Add Technician
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={data?.data || []}
        loading={loading}
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Search technicians..."
        sort={sort}
        onSortChange={setSort}
        page={data?.meta?.page || page}
        totalPages={data?.meta?.totalPages || 1}
        onPageChange={setPage}
        emptyTitle="No technicians found"
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register New Technician" maxWidth="max-w-xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <input required placeholder="Full Name" className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input required type="email" placeholder="Email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input required minLength={6} type="password" placeholder="Password" className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <input placeholder="Phone" className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input placeholder="Employee ID" className="input-field" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} />
            <input type="number" min="0" placeholder="Years of Experience" className="input-field" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Specialization</label>
            <div className="flex flex-wrap gap-2">
              {SPECIALIZATIONS.map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => toggleSpecialization(spec)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                    form.specialization.includes(spec) ? 'bg-primary text-white border-primary' : 'border-black/15 text-dark/60'
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          <textarea placeholder="Short bio (optional)" rows={2} className="input-field" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />

          <button type="submit" disabled={creating} className="btn-primary w-full">
            {creating ? <Spinner size={18} /> : 'Register Technician'}
          </button>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminTechnicians;
