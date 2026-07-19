import React from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Phone, Mail, Wrench as WrenchIcon, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import RepairTimeline from '../../components/common/RepairTimeline';
import StatusBadge from '../../components/common/StatusBadge';
import Spinner from '../../components/common/Spinner';
import useFetch from '../../hooks/useFetch';
import repairService from '../../services/repairService';

const RequestDetail = () => {
  const { id } = useParams();
  const { data, loading, refetch } = useFetch(async () => {
    const { data } = await repairService.getById(id);
    return data.data.repair;
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this repair request?')) return;
    try {
      await repairService.cancel(id);
      toast.success('Repair request cancelled');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to cancel this request');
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

  const canCancel = ['Submitted', 'Accepted'].includes(data.status);

  return (
    <DashboardLayout title={`Ticket ${data.ticketNumber}`} subtitle={`${data.brand} ${data.model}`}>
      <Link to="/customer/my-requests" className="inline-flex items-center gap-1.5 text-sm text-dark/60 dark:text-cream/60 mb-5 hover:text-primary">
        <ArrowLeft className="w-4 h-4" /> Back to My Requests
      </Link>

      <div className="card p-6 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <StatusBadge status={data.status} />
          {canCancel && (
            <button onClick={handleCancel} className="text-xs font-semibold text-red-600 hover:underline flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" /> Cancel Request
            </button>
          )}
        </div>
        <RepairTimeline currentStatus={data.status} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Device & Issue Details</h3>
            <div className="grid sm:grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <p className="text-dark/50">Device Type</p>
                <p className="font-medium">{data.deviceType}</p>
              </div>
              <div>
                <p className="text-dark/50">Brand & Model</p>
                <p className="font-medium">{data.brand} {data.model}</p>
              </div>
              <div>
                <p className="text-dark/50">Priority</p>
                <p className="font-medium">{data.priority}</p>
              </div>
              <div>
                <p className="text-dark/50">Submitted</p>
                <p className="font-medium">{new Date(data.createdAt).toLocaleString()}</p>
              </div>
            </div>
            <p className="text-dark/50 text-sm mb-1">Issue Description</p>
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
                    <p className="text-xs text-dark/40 mt-1">
                      {n.addedBy?.name || 'Technician'} · {new Date(n.addedAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Cost Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-dark/50">Estimated Cost</span>
                <span className="font-medium">${data.estimatedCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark/50">Final Cost</span>
                <span className="font-medium">${data.finalCost.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {data.assignedTechnician && (
            <div className="card p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <WrenchIcon className="w-4 h-4 text-primary" /> Assigned Technician
              </h3>
              <p className="font-medium text-sm">{data.assignedTechnician.user?.name}</p>
              <div className="flex items-center gap-1.5 text-xs text-dark/50 mt-2">
                <Mail className="w-3.5 h-3.5" /> {data.assignedTechnician.user?.email}
              </div>
              {data.assignedTechnician.user?.phone && (
                <div className="flex items-center gap-1.5 text-xs text-dark/50 mt-1">
                  <Phone className="w-3.5 h-3.5" /> {data.assignedTechnician.user?.phone}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default RequestDetail;
