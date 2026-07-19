import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import RepairTimeline from '../../components/common/RepairTimeline';
import StatusBadge from '../../components/common/StatusBadge';
import Spinner from '../../components/common/Spinner';
import useFetch from '../../hooks/useFetch';
import repairService from '../../services/repairService';

const STATUS_FLOW = ['Assigned', 'Diagnosing', 'Repairing', 'Quality Check', 'Completed', 'Delivered'];

const TechnicianRepairDetail = () => {
  const { id } = useParams();
  const { data, loading, refetch } = useFetch(async () => {
    const { data } = await repairService.getById(id);
    return data.data.repair;
  }, [id]);

  const [note, setNote] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [costs, setCosts] = useState({ estimatedCost: '', finalCost: '' });
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (data) {
      setCosts({ estimatedCost: data.estimatedCost, finalCost: data.finalCost });
      setNextStatus(data.status);
    }
  }, [data]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await repairService.updateStatus(id, nextStatus, note);
      toast.success('Status updated successfully');
      setNote('');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCostUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await repairService.updateCost(id, {
        estimatedCost: Number(costs.estimatedCost),
        finalCost: Number(costs.finalCost),
      });
      toast.success('Cost updated successfully');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update cost');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddNote = async (noteText) => {
    if (!noteText.trim()) return;
    try {
      await repairService.addNote(id, noteText);
      toast.success('Note added');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add note');
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Loading...">
        <div className="flex justify-center py-20 text-primary">
          <Spinner size={32} />
        </div>
      </DashboardLayout>
    );
  }
  if (!data) return null;

  return (
    <DashboardLayout title={`Ticket ${data.ticketNumber}`} subtitle={`${data.brand} ${data.model} · ${data.customerName}`}>
      <Link to="/technician/assigned-repairs" className="inline-flex items-center gap-1.5 text-sm text-dark/60 dark:text-cream/60 mb-5 hover:text-primary">
        <ArrowLeft className="w-4 h-4" /> Back to Assigned Repairs
      </Link>

      <div className="card p-6 mb-6">
        <div className="mb-6">
          <StatusBadge status={data.status} />
        </div>
        <RepairTimeline currentStatus={data.status} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Issue Description</h3>
            <p className="text-sm">{data.issueDescription}</p>
            {data.images?.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-5">
                {data.images.map((img, i) => (
                  <img key={i} src={img.url} alt="device" className="w-24 h-24 object-cover rounded-xl border border-black/5" />
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleStatusUpdate} className="card p-6 space-y-4">
            <h3 className="font-semibold">Update Repair Status</h3>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Status</label>
              <select className="input-field" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                {STATUS_FLOW.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Note (optional)</label>
              <textarea className="input-field" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note about this update..." />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary text-sm">
              {submitting ? <Spinner size={16} /> : 'Update Status'}
            </button>
          </form>

          <div className="card p-6">
            <h3 className="font-semibold mb-4">Repair Notes</h3>
            {!data.repairNotes?.length ? (
              <p className="text-sm text-dark/50 mb-4">No notes added yet.</p>
            ) : (
              <div className="space-y-3 mb-4">
                {data.repairNotes.map((n, i) => (
                  <div key={i} className="text-sm p-3 rounded-xl bg-cream dark:bg-white/5">
                    <p>{n.note}</p>
                    <p className="text-xs text-dark/40 mt-1">
                      {n.addedBy?.name || 'You'} · {new Date(n.addedAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <AddNoteForm onAdd={handleAddNote} />
          </div>
        </div>

        <div className="space-y-6">
          <form onSubmit={handleCostUpdate} className="card p-6 space-y-4">
            <h3 className="font-semibold">Update Cost</h3>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Estimated Cost ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="input-field"
                value={costs.estimatedCost}
                onChange={(e) => setCosts({ ...costs, estimatedCost: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Final Cost ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="input-field"
                value={costs.finalCost}
                onChange={(e) => setCosts({ ...costs, finalCost: e.target.value })}
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-secondary text-sm w-full">
              {submitting ? <Spinner size={16} /> : 'Save Cost'}
            </button>
          </form>

          <div className="card p-6">
            <h3 className="font-semibold mb-3">Customer</h3>
            <p className="text-sm font-medium">{data.customerName}</p>
            <p className="text-xs text-dark/50 mt-1">{data.email}</p>
            <p className="text-xs text-dark/50">{data.phone}</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

const AddNoteForm = ({ onAdd }) => {
  const [text, setText] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onAdd(text);
        setText('');
      }}
      className="flex gap-2"
    >
      <input className="input-field flex-1" placeholder="Add a repair note..." value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="btn-secondary text-sm !px-4">
        Add
      </button>
    </form>
  );
};

export default TechnicianRepairDetail;
