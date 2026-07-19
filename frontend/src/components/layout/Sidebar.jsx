import React from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Wrench,
  Users,
  UserCog,
  FileText,
  PlusCircle,
  ListChecks,
  User,
  LogOut,
  X,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_BY_ROLE = {
  customer: [
    { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/customer/new-request', label: 'New Request', icon: PlusCircle },
    { to: '/customer/my-requests', label: 'My Requests', icon: Wrench },
    { to: '/customer/invoices', label: 'Invoices', icon: FileText },
    { to: '/customer/profile', label: 'Profile', icon: User },
  ],
  technician: [
    { to: '/technician/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/technician/assigned-repairs', label: 'Assigned Repairs', icon: ListChecks },
    { to: '/technician/profile', label: 'Profile', icon: User },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/repairs', label: 'Repair Requests', icon: Wrench },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/technicians', label: 'Technicians', icon: UserCog },
    { to: '/admin/invoices', label: 'Invoices', icon: FileText },
    { to: '/admin/categories', label: 'Device Categories', icon: Layers },
    { to: '/admin/profile', label: 'Profile', icon: User },
  ],
};

const Sidebar = ({ mobileOpen, onCloseMobile }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Customers and technicians can jump out to the public website from the logo.
  // They can always get back into their panel via the "Dashboard" button that
  // appears in the site navbar while they remain signed in.
  const canVisitWebsite = user?.role === 'customer' || user?.role === 'technician';

  const logo = (
    <div className="flex items-center gap-2 font-display text-lg font-semibold text-primary">
      <span className="w-8 h-8 rounded-lg bg-gradient-warm flex items-center justify-center text-white text-sm">
        <Wrench className="w-4 h-4" />
      </span>
      RepairDesk
    </div>
  );

  const content = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-6">
        {canVisitWebsite ? (
          <Link to="/" title="Visit website" className="hover:opacity-80 transition-opacity">
            {logo}
          </Link>
        ) : (
          logo
        )}
        <button className="lg:hidden p-1" onClick={onCloseMobile}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-gradient-warm text-white shadow-card'
                  : 'text-dark/70 dark:text-cream/70 hover:bg-black/5 dark:hover:bg-white/10'
              }`
            }
          >
            <Icon className="w-4.5 h-4.5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-black/5 dark:border-white/10">
        <div className="flex items-center gap-3 px-2 py-2 mb-2">
          <div className="w-9 h-9 rounded-full bg-accent/40 flex items-center justify-center font-semibold text-primary">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-dark/50 dark:text-cream/50 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
        >
          <LogOut className="w-4.5 h-4.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-black/5 dark:border-white/10 bg-white dark:bg-[#211c18] h-screen sticky top-0">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={onCloseMobile} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white dark:bg-[#211c18] shadow-xl">{content}</aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;