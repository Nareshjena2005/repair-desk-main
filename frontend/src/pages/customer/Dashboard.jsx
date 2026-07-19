import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Clock, CheckCircle2, PlusCircle } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import useFetch from '../../hooks/useFetch';
import dashboardService from '../../services/dashboardService';
import { useAuth } from '../../context/AuthContext';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const { data, loading } = useFetch(async () => {
    const { data } = await dashboardService.getCustomerStats();
    return data.data;
  }, []);

  return (
    <DashboardLayout title={`Welcome, ${user?.name?.split(' ')[0]}`} subtitle="Here's an overview of your repairs">
      <div className="flex justify-end mb-6">
        <Link to="/customer/new-request" className="btn-primary text-sm">
          <PlusCircle className="w-4 h-4" /> New Repair Request
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          <>
            <StatCard icon={Wrench} label="Total Repairs" value={data?.totalRepairs ?? 0} />
            <StatCard icon={Clock} label="Active Repairs" value={data?.activeRepairs ?? 0} accent="text-status-pending" />
            <StatCard icon={CheckCircle2} label="Completed Repairs" value={data?.completedRepairs ?? 0} accent="text-status-completed" />
          </>
        )}
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-lg">Recent Requests</h3>
          <Link to="/customer/my-requests" className="text-sm font-semibold text-primary hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-dark/50">Loading...</p>
        ) : !data?.recentRequests?.length ? (
          <EmptyState
            title="No repair requests yet"
            description="Submit your first repair request to see it here."
            action={
              <Link to="/customer/new-request" className="btn-primary text-sm">
                Submit a Request
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-black/5 dark:divide-white/5">
            {data.recentRequests.map((r) => (
              <Link
                key={r._id}
                to={`/customer/my-requests/${r._id}`}
                className="flex items-center justify-between py-4 hover:bg-cream/60 dark:hover:bg-white/5 -mx-2 px-2 rounded-lg transition-colors"
              >
                <div>
                  <p className="font-semibold text-sm">
                    {r.brand} {r.model} <span className="text-dark/40 font-normal">· {r.ticketNumber}</span>
                  </p>
                  <p className="text-xs text-dark/50 dark:text-cream/50 mt-0.5">{r.deviceType}</p>
                </div>
                <StatusBadge status={r.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CustomerDashboard;
