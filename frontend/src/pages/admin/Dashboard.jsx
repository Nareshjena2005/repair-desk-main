import React from 'react';
import { Link } from 'react-router-dom';
import { Users, UserCog, Wrench, DollarSign } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import useFetch from '../../hooks/useFetch';
import dashboardService from '../../services/dashboardService';

const COLORS = ['#E8912D', '#2F7FE0', '#8B5E3C', '#B98A5A', '#D8B892', '#0FA968', '#22A55B', '#A97A54', '#6E4A2F'];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminDashboard = () => {
  const { data, loading } = useFetch(async () => {
    const { data } = await dashboardService.getAdminStats();
    return data.data;
  }, []);

  const statusChartData = (data?.statusDistribution || []).map((s) => ({ name: s._id, value: s.count }));
  const revenueChartData = (data?.monthlyRevenue || []).map((r) => ({
    month: `${MONTH_NAMES[r._id.month - 1]} ${r._id.year}`,
    revenue: r.total,
  }));

  return (
    <DashboardLayout title="Admin Dashboard" subtitle="Business overview and analytics">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {loading ? (
          <>
            <CardSkeleton /><CardSkeleton /><CardSkeleton /><CardSkeleton />
          </>
        ) : (
          <>
            <StatCard icon={Users} label="Total Customers" value={data?.totalCustomers ?? 0} />
            <StatCard icon={UserCog} label="Total Technicians" value={data?.totalTechnicians ?? 0} accent="text-secondary" />
            <StatCard icon={Wrench} label="Total Repairs" value={data?.totalRepairs ?? 0} accent="text-status-repairing" />
            <StatCard icon={DollarSign} label="Total Revenue" value={`$${(data?.totalRevenue ?? 0).toFixed(2)}`} accent="text-status-completed" />
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="card p-6 lg:col-span-2">
          <h3 className="font-semibold mb-4">Monthly Revenue</h3>
          {!loading && revenueChartData.length === 0 ? (
            <EmptyState title="No revenue data yet" description="Paid invoices will populate this chart." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#00000010" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                <Bar dataKey="revenue" fill="#8B5E3C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-4">Repair Status Distribution</h3>
          {!loading && statusChartData.length === 0 ? (
            <EmptyState title="No repairs yet" description="Status breakdown will appear here." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={statusChartData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {statusChartData.map((entry, i) => (
                    <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold">Recent Repair Requests</h3>
            <Link to="/admin/repairs" className="text-sm font-semibold text-primary hover:underline">
              View all
            </Link>
          </div>
          {!data?.recentRepairs?.length ? (
            <EmptyState title="No repair requests yet" />
          ) : (
            <div className="divide-y divide-black/5 dark:divide-white/5">
              {data.recentRepairs.map((r) => (
                <div key={r._id} className="flex items-center justify-between py-3.5">
                  <div>
                    <p className="font-semibold text-sm">{r.brand} {r.model} <span className="text-dark/40 font-normal">· {r.ticketNumber}</span></p>
                    <p className="text-xs text-dark/50">{r.customer?.name}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold">Latest Registered Customers</h3>
            <Link to="/admin/customers" className="text-sm font-semibold text-primary hover:underline">
              View all
            </Link>
          </div>
          {!data?.recentCustomers?.length ? (
            <EmptyState title="No customers yet" />
          ) : (
            <div className="divide-y divide-black/5 dark:divide-white/5">
              {data.recentCustomers.map((c) => (
                <div key={c._id} className="flex items-center gap-3 py-3.5">
                  <div className="w-9 h-9 rounded-full bg-accent/40 flex items-center justify-center font-semibold text-primary text-sm">
                    {c.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{c.name}</p>
                    <p className="text-xs text-dark/50">{c.email}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
