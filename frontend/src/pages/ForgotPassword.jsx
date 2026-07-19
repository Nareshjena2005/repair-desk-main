import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Wrench, Mail, ArrowLeft } from 'lucide-react';
import authService from '../services/authService';
import Spinner from '../components/common/Spinner';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authService.forgotPassword(email);
      setSent(true);
      if (data?.data?.resetUrl) setDevLink(data.data.resetUrl);
      toast.success('If that email is registered, a reset link has been sent.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream dark:bg-[#1E1A16] px-6 py-12">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-primary justify-center mb-8">
          <span className="w-9 h-9 rounded-xl bg-gradient-warm flex items-center justify-center text-white">
            <Wrench className="w-4.5 h-4.5" />
          </span>
          RepairDesk
        </Link>

        <div className="card p-8">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-dark/60 dark:text-cream/60 mb-5 hover:text-primary">
            <ArrowLeft className="w-4 h-4" /> Back to login
          </Link>
          <h1 className="text-2xl font-display font-semibold mb-1">Forgot password?</h1>
          <p className="text-sm text-dark/60 dark:text-cream/60 mb-6">Enter your email and we'll send you a reset link.</p>

          {sent ? (
            <div className="text-sm bg-status-completed/10 text-status-completed rounded-xl p-4">
              Check your inbox for a password reset link.
              {devLink && (
                <p className="mt-2 text-xs break-all">
                  Dev preview link:{' '}
                  <Link to={devLink.replace(window.location.origin, '')} className="underline">
                    {devLink}
                  </Link>
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" />
                  <input
                    type="email"
                    required
                    className="input-field pl-9"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? <Spinner size={18} /> : 'Send Reset Link'}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
