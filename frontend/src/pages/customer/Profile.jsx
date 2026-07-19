import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { User, Lock } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Spinner from '../../components/common/Spinner';
import { useAuth } from '../../context/AuthContext';
import userService from '../../services/userService';
import authService from '../../services/authService';

const Profile = () => {
  const { user, updateUserInContext } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await userService.updateProfile(profileForm);
      updateUserInContext(data.data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <DashboardLayout title="Profile" subtitle="Manage your account information">
      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={handleProfileSubmit} className="card p-6 space-y-4">
          <h3 className="font-semibold flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-primary" /> Personal Information
          </h3>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Full Name</label>
            <input className="input-field" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Email</label>
            <input className="input-field opacity-60" value={user?.email} disabled />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Phone</label>
            <input className="input-field" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Address</label>
            <textarea
              className="input-field"
              rows={3}
              value={profileForm.address}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
            />
          </div>
          <button type="submit" disabled={savingProfile} className="btn-primary">
            {savingProfile ? <Spinner size={18} /> : 'Save Changes'}
          </button>
        </form>

        <form onSubmit={handlePasswordSubmit} className="card p-6 space-y-4">
          <h3 className="font-semibold flex items-center gap-2 mb-2">
            <Lock className="w-4 h-4 text-primary" /> Change Password
          </h3>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Current Password</label>
            <input
              type="password"
              required
              className="input-field"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="input-field"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Confirm New Password</label>
            <input
              type="password"
              required
              className="input-field"
              value={passwordForm.confirmNewPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmNewPassword: e.target.value })}
            />
          </div>
          <button type="submit" disabled={savingPassword} className="btn-primary">
            {savingPassword ? <Spinner size={18} /> : 'Update Password'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
