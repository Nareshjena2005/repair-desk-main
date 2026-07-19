import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import ProtectedRoute from './components/layout/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import CustomerDashboard from './pages/customer/Dashboard';
import NewRequest from './pages/customer/NewRequest';
import MyRequests from './pages/customer/MyRequests';
import RequestDetail from './pages/customer/RequestDetail';
import CustomerInvoices from './pages/customer/Invoices';
import Profile from './pages/customer/Profile';

import TechnicianDashboard from './pages/technician/Dashboard';
import AssignedRepairs from './pages/technician/AssignedRepairs';
import TechnicianRepairDetail from './pages/technician/RepairDetail';

import AdminDashboard from './pages/admin/Dashboard';
import AdminRepairs from './pages/admin/Repairs';
import AdminRepairDetail from './pages/admin/RepairDetail';
import AdminCustomers from './pages/admin/Customers';
import AdminTechnicians from './pages/admin/Technicians';
import AdminInvoices from './pages/admin/Invoices';
import AdminCategories from './pages/admin/Categories';

function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ style: { borderRadius: '9999px', fontSize: '14px' } }} />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Customer */}
        <Route path="/customer/dashboard" element={<ProtectedRoute allowedRoles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
        <Route path="/customer/new-request" element={<ProtectedRoute allowedRoles={['customer']}><NewRequest /></ProtectedRoute>} />
        <Route path="/customer/my-requests" element={<ProtectedRoute allowedRoles={['customer']}><MyRequests /></ProtectedRoute>} />
        <Route path="/customer/my-requests/:id" element={<ProtectedRoute allowedRoles={['customer']}><RequestDetail /></ProtectedRoute>} />
        <Route path="/customer/invoices" element={<ProtectedRoute allowedRoles={['customer']}><CustomerInvoices /></ProtectedRoute>} />
        <Route path="/customer/profile" element={<ProtectedRoute allowedRoles={['customer']}><Profile /></ProtectedRoute>} />

        {/* Technician */}
        <Route path="/technician/dashboard" element={<ProtectedRoute allowedRoles={['technician']}><TechnicianDashboard /></ProtectedRoute>} />
        <Route path="/technician/assigned-repairs" element={<ProtectedRoute allowedRoles={['technician']}><AssignedRepairs /></ProtectedRoute>} />
        <Route path="/technician/assigned-repairs/:id" element={<ProtectedRoute allowedRoles={['technician']}><TechnicianRepairDetail /></ProtectedRoute>} />
        <Route path="/technician/profile" element={<ProtectedRoute allowedRoles={['technician']}><Profile /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/repairs" element={<ProtectedRoute allowedRoles={['admin']}><AdminRepairs /></ProtectedRoute>} />
        <Route path="/admin/repairs/:id" element={<ProtectedRoute allowedRoles={['admin']}><AdminRepairDetail /></ProtectedRoute>} />
        <Route path="/admin/customers" element={<ProtectedRoute allowedRoles={['admin']}><AdminCustomers /></ProtectedRoute>} />
        <Route path="/admin/technicians" element={<ProtectedRoute allowedRoles={['admin']}><AdminTechnicians /></ProtectedRoute>} />
        <Route path="/admin/invoices" element={<ProtectedRoute allowedRoles={['admin']}><AdminInvoices /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['admin']}><AdminCategories /></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute allowedRoles={['admin']}><Profile /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
