import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Wrench, Mail, Lock, Eye, EyeOff, User, HardHat, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/common/Spinner';

const ROLES = [
  {
    key: 'customer',
    label: 'Customer',
    description: 'Track your device repairs & invoices',
    icon: User,
  },
  {
    key: 'technician',
    label: 'Technician',
    description: 'View and manage assigned repairs',
    icon: HardHat,
  },
];

const Login = () => {
  const [step, setStep] = useState('role'); // 'role' | 'credentials'
  const [selectedRole, setSelectedRole] = useState(null);
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSelectRole = (roleKey) => {
    setSelectedRole(roleKey);
    setStep('credentials');
  };

  const handleBack = () => {
    setStep('role');
    setForm({ email: '', password: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form);

      if (user.role !== selectedRole) {
        logout();
        toast.error(`This account isn't registered as a ${ROLES.find((r) => r.key === selectedRole)?.label}.`);
        return;
      }

      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      const redirectTo = location.state?.from?.pathname || `/${user.role}/dashboard`;
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const activeRole = ROLES.find((r) => r.key === selectedRole);

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream dark:bg-[#1E1A16] px-6 py-12">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-primary justify-center mb-8">
          <span className="w-9 h-9 rounded-xl bg-gradient-warm flex items-center justify-center text-white">
            <Wrench className="w-4.5 h-4.5" />
          </span>
          RepairDesk
        </Link>

        <div className="card p-8">
          <AnimatePresence mode="wait">
            {step === 'role' ? (
              <motion.div
                key="role-step"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="text-2xl font-display font-semibold mb-1">Welcome back</h1>
                <p className="text-sm text-dark/60 dark:text-cream/60 mb-6">Sign in to manage your repairs.</p>

                <div className="space-y-3">
                  {ROLES.map(({ key, label, description, icon: Icon }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectRole(key)}
                      className="w-full flex items-center gap-4 p-4 rounded-xl border border-black/10 dark:border-white/10 hover:border-primary hover:bg-primary/5 transition-colors text-left"
                    >
                      <span className="w-11 h-11 shrink-0 rounded-xl bg-gradient-warm flex items-center justify-center text-white">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span>
                        <span className="block font-semibold">{label}</span>
                        <span className="block text-xs text-dark/50 dark:text-cream/50">{description}</span>
                      </span>
                    </button>
                  ))}
                </div>

                <p className="text-sm text-center text-dark/60 dark:text-cream/60 mt-6">
                  Don't have an account?{' '}
                  <Link to="/register" className="text-primary font-semibold hover:underline">
                    Create one
                  </Link>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="credentials-step"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25 }}
              >
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex items-center gap-1.5 text-xs font-semibold text-dark/50 dark:text-cream/50 hover:text-primary mb-4"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>

                <div className="flex items-center gap-3 mb-1">
                  <span className="w-9 h-9 shrink-0 rounded-lg bg-gradient-warm flex items-center justify-center text-white">
                    {activeRole && <activeRole.icon className="w-4.5 h-4.5" />}
                  </span>
                  <h1 className="text-2xl font-display font-semibold">{activeRole?.label} Sign In</h1>
                </div>
                <p className="text-sm text-dark/60 dark:text-cream/60 mb-6">Enter your credentials to continue.</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" />
                      <input
                        type="email"
                        required
                        autoFocus
                        className="input-field pl-9"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-sm font-medium">Password</label>
                      <Link to="/forgot-password" className="text-xs font-semibold text-primary hover:underline">
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        className="input-field pl-9 pr-10"
                        placeholder="••••••••"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                      />
                      <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-dark/40" onClick={() => setShowPassword((s) => !s)}>
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                    {loading ? <Spinner size={18} /> : 'Sign In'}
                  </button>
                </form>

                {selectedRole === 'customer' && (
                  <p className="text-sm text-center text-dark/60 dark:text-cream/60 mt-6">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-primary font-semibold hover:underline">
                      Create one
                    </Link>
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;