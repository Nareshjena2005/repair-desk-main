import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, FileText } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import RepairTimeline from '../../components/common/RepairTimeline';
import StatusBadge from '../../components/common/StatusBadge';
import Spinner from '../../components/common/Spinner';
import useFetch from '../../hooks/useFetch';
import repairService from '../../services/repairService';
import invoiceService from '../../services/invoiceService';

const STATUS_FLOW = ['Submitted', 'Accepted', 'Assigned', 'Diagnosing', 'Repairing', 'Quality Check', 'Completed', 'Delivered', 'Cancelled'];

const AdminRepairDetail = () => {
  const { id } = useParams();
  const { data, loading, refetch } = useFetch(async () => {
    const { data } = await repairService.getById(id);
    return data.data.repair;
  }, [id]);

  const [nextStatus, setNextStatus] = useState('');
  const [costs, setCosts] = useState({ estimatedCost: '', finalCost: '' });
  const [submitting, setSubmitting] = useState(false);
  const [generatingInvoice, setGeneratingInvoice] = useState(false);

  useEffect(() => {
    if (data) {
      setNextStatus(data.status);
      setCosts({ estimatedCost: data.estimatedCost, finalCost: data.finalCost });
    }
  }, [data]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await repairService.updateStatus(id, nextStatus);
      toast.success('Status updated successfully');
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
      await repairService.updateCost(id, { estimatedCost: Number(costs.estimatedCost), finalCost: Number(costs.finalCost) });
      toast.success('Cost updated successfully');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update cost');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateInvoice = async () => {
    setGeneratingInvoice(true);
    try {
      await invoiceService.create({ repairRequestId: id });
      toast.success('Invoice generated successfully');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to generate invoice');
    } finally {
      setGeneratingInvoice(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Loading...">
        <div className="flex justify-center py-20 text-primary"><Spinner size={32} /></div>
      </DashboardLayout>
    );
  }
  if (!data) return null;

  return (
    <DashboardLayout title={`Ticket ${data.ticketNumber}`} subtitle={`${data.brand} ${data.model} · ${data.customerName}`}>
      <Link to="/admin/repairs" className="inline-flex items-center gap-1.5 text-sm text-dark/60 dark:text-cream/60 mb-5 hover:text-primary">
        <ArrowLeft className="w-4 h-4" /> Back to Repair Requests
      </Link>

      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <StatusBadge status={data.status} />
          <button onClick={handleGenerateInvoice} disabled={generatingInvoice} className="btn-secondary text-sm">
            {generatingInvoice ? <Spinner size={16} /> : <><FileText className="w-4 h-4" /> Generate Invoice</>}
          </button>
        </div>
        <RepairTimeline currentStatus={data.status} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Device & Customer Details</h3>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div><p className="text-dark/50">Customer</p><p className="font-medium">{data.customerName}</p></div>
              <div><p className="text-dark/50">Email</p><p className="font-medium">{data.email}</p></div>
              <div><p className="text-dark/50">Phone</p><p className="font-medium">{data.phone}</p></div>
              <div><p className="text-dark/50">Device</p><p className="font-medium">{data.deviceType} — {data.brand} {data.model}</p></div>
              <div><p className="text-dark/50">Priority</p><p className="font-medium">{data.priority}</p></div>
              <div><p className="text-dark/50">Submitted</p><p className="font-medium">{new Date(data.createdAt).toLocaleString()}</p></div>
            </div>
            <p className="text-dark/50 text-sm mt-4 mb-1">Issue Description</p>
            <p className="text-sm">{data.issueDescription}</p>
            {data.images?.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-5">
                {data.images.map((img, i) => (
                  <img key={i} src={img.url} alt="device" className="w-24 h-24 object-cover rounded-xl border border-black/5" />
                ))}
              </div>
            )}
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-4">Repair Notes</h3>
            {!data.repairNotes?.length ? (
              <p className="text-sm text-dark/50">No notes added yet.</p>
            ) : (
              <div className="space-y-3">
                {data.repairNotes.map((n, i) => (
                  <div key={i} className="text-sm p-3 rounded-xl bg-cream dark:bg-white/5">
                    <p>{n.note}</p>
                    <p className="text-xs text-dark/40 mt-1">{n.addedBy?.name} · {new Date(n.addedAt).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-4">Status History</h3>
            <div className="space-y-3">
              {data.statusHistory?.slice().reverse().map((h, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <StatusBadge status={h.status} />
                  <span className="text-dark/50 text-xs">{new Date(h.changedAt).toLocaleString()}</span>
                  {h.changedBy?.name && <span className="text-dark/40 text-xs">by {h.changedBy.name}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <form onSubmit={handleStatusUpdate} className="card p-6 space-y-4">
            <h3 className="font-semibold">Update Status</h3>
            <select className="input-field" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
              {STATUS_FLOW.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button type="submit" disabled={submitting} className="btn-primary text-sm w-full">
              {submitting ? <Spinner size={16} /> : 'Update Status'}
            </button>
          </form>

          <form onSubmit={handleCostUpdate} className="card p-6 space-y-4">
            <h3 className="font-semibold">Update Cost</h3>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Estimated Cost ($)</label>
              <input type="number" min="0" step="0.01" className="input-field" value={costs.estimatedCost} onChange={(e) => setCosts({ ...costs, estimatedCost: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Final Cost ($)</label>
              <input type="number" min="0" step="0.01" className="input-field" value={costs.finalCost} onChange={(e) => setCosts({ ...costs, finalCost: e.target.value })} />
            </div>
            <button type="submit" disabled={submitting} className="btn-secondary text-sm w-full">
              {submitting ? <Spinner size={16} /> : 'Save Cost'}
            </button>
          </form>

          {data.assignedTechnician && (
            <div className="card p-6">
              <h3 className="font-semibold mb-3">Assigned Technician</h3>
              <p className="text-sm font-medium">{data.assignedTechnician.user?.name}</p>
              <p className="text-xs text-dark/50 mt-1">{data.assignedTechnician.user?.email}</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminRepairDetail;
