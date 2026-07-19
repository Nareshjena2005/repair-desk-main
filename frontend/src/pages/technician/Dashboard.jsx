import React from 'react';
import { Link } from 'react-router-dom';
import { ListChecks, Clock, CheckCircle2, CalendarClock } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import useFetch from '../../hooks/useFetch';
import dashboardService from '../../services/dashboardService';
import { useAuth } from '../../context/AuthContext';

const TechnicianDashboard = () => {
  const { user } = useAuth();
  const { data, loading } = useFetch(async () => {
    const { data } = await dashboardService.getTechnicianStats();
    return data.data;
  }, []);

  return (
    <DashboardLayout title={`Welcome, ${user?.name?.split(' ')[0]}`} subtitle="Here's your repair workload">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          <>
            <StatCard icon={ListChecks} label="Assigned Repairs" value={data?.assignedRepairs ?? 0} />
            <StatCard icon={Clock} label="Pending Repairs" value={data?.pendingRepairs ?? 0} accent="text-status-pending" />
            <StatCard icon={CheckCircle2} label="Completed Repairs" value={data?.completedRepairs ?? 0} accent="text-status-completed" />
          </>
        )}
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <CalendarClock className="w-4.5 h-4.5 text-primary" /> Today's Tasks
          </h3>
          <Link to="/technician/assigned-repairs" className="text-sm font-semibold text-primary hover:underline">
            View all assigned
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-dark/50">Loading...</p>
        ) : !data?.todaysTasks?.length ? (
          <EmptyState title="No tasks for today" description="Newly assigned or in-progress repairs updated today will show up here." />
        ) : (
          <div className="divide-y divide-black/5 dark:divide-white/5">
            {data.todaysTasks.map((r) => (
              <Link
                key={r._id}
                to={`/technician/assigned-repairs/${r._id}`}
                className="flex items-center justify-between py-4 hover:bg-cream/60 dark:hover:bg-white/5 -mx-2 px-2 rounded-lg transition-colors"
              >
                <div>
                  <p className="font-semibold text-sm">
                    {r.brand} {r.model} <span className="text-dark/40 font-normal">· {r.ticketNumber}</span>
                  </p>
                  <p className="text-xs text-dark/50 dark:text-cream/50 mt-0.5">{r.customerName}</p>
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

export default TechnicianDashboard;
