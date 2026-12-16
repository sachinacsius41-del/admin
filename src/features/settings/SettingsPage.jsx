
import { useEffect, useState } from 'react';
import {
  User,
  Mail,
  Lock,
  Save,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../api/axios';
import API_ENDPOINTS from '../../api/endpoints';
import PageHeader from '../../components/common/PageHeader';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchAdminProfile } from '../auth/authSlice';

const SettingsPage = () => {
  const dispatch = useAppDispatch();
  const { admin } = useAppSelector((state) => state.auth);

  const [profile, setProfile] = useState({
    name: '',
    email: '',
  });

  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    if (admin) {
      setProfile({
        name: admin.name || '',
        email: admin.email || '',
      });
    }
  }, [admin]);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPassword((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    if (!profile.name.trim() || !profile.email.trim()) {
      toast.error('Name and email are required.');
      return;
    }

    try {
      setSavingProfile(true);

      await api.patch(
        API_ENDPOINTS.ADMIN.UPDATE_PROFILE,
        {
          name: profile.name.trim(),
          email: profile.email.trim(),
        }
      );

      await dispatch(fetchAdminProfile()).unwrap();

      toast.success('Profile updated successfully.');
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Unable to update profile.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    if (!password.currentPassword || !password.newPassword) {
      toast.error('Please complete all password fields.');
      return;
    }

    if (password.newPassword.length < 8) {
      toast.error('New password must contain at least 8 characters.');
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    try {
      setSavingPassword(true);

      await api.patch(
        API_ENDPOINTS.ADMIN.CHANGE_PASSWORD,
        {
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
        }
      );

      setPassword({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      toast.success('Password changed successfully.');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to change password.'
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your administrator profile and account security."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-5">
              <div className="rounded-xl bg-[#f5eee5] p-3 text-[#a37547]">
                <User size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-[#471d2c]">
                  Administrator Profile
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Update your account information.
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    placeholder="Enter your name"
                    required
                    className="form-input pl-11"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    placeholder="Enter your email"
                    required
                    className="form-input pl-11"
                  />
                </div>
              </div>

              <div className="flex justify-end border-t border-gray-100 pt-5">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#471d2c] px-6 py-3 text-sm font-semibold text-white hover:bg-[#60283c] disabled:opacity-60"
                >
                  <Save size={17} />
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </section>

          <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-5">
              <div className="rounded-xl bg-[#f5eee5] p-3 text-[#a37547]">
                <Lock size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-[#471d2c]">
                  Change Password
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Keep your administrator account secure.
                </p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Current Password
                </label>

                <div className="relative">
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    name="currentPassword"
                    value={password.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                    required
                    className="form-input pr-12"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPasswords((current) => !current)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                  >
                    {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  New Password
                </label>

                <input
                  type={showPasswords ? 'text' : 'password'}
                  name="newPassword"
                  value={password.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                  className="form-input"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Confirm New Password
                </label>

                <input
                  type={showPasswords ? 'text' : 'password'}
                  name="confirmPassword"
                  value={password.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm your new password"
                  minLength={8}
                  required
                  className="form-input"
                />
              </div>

              <div className="flex justify-end border-t border-gray-100 pt-5">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#471d2c] px-6 py-3 text-sm font-semibold text-white hover:bg-[#60283c] disabled:opacity-60"
                >
                  <Lock size={17} />
                  {savingPassword ? 'Updating...' : 'Change Password'}
                </button>
              </div>
            </form>
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#471d2c] text-white">
            <ShieldCheck size={27} />
          </div>

          <h3 className="mt-5 font-serif text-xl font-semibold text-[#471d2c]">
            Account Security
          </h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Your administrator account controls products, categories, quote
            requests and customer messages.
          </p>

          <div className="mt-6 space-y-4 border-t border-gray-100 pt-5">
            <div>
              <p className="text-xs text-gray-400">Account Name</p>
              <p className="mt-1 break-words text-sm font-semibold text-gray-700">
                {admin?.name || 'Administrator'}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-400">Account Email</p>
              <p className="mt-1 break-words text-sm font-semibold text-gray-700">
                {admin?.email || 'Not available'}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-400">Account Role</p>
              <p className="mt-1 inline-flex rounded-full bg-[#f5eee5] px-3 py-1 text-xs font-semibold capitalize text-[#8f623b]">
                {admin?.role || 'Admin'}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default SettingsPage;
