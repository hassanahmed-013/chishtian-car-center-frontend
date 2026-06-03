import { useState, useEffect } from 'react';
import { Lock, Shield, Trash2, Save, Loader, Mail, Phone, KeyRound, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';
import CollapsibleSection from '../../components/ui/CollapsibleSection';

const AccountSettingsPage = ({ title = 'Account Settings' }) => {
  const { user, updateProfile, logout } = useAuth();
  const [phone, setPhone] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (user?.phone) setPhone(user.phone);
    else if (user) setPhone('');
  }, [user?.phone, user?._id]);

  const phoneChanged = (user?.phone || '').trim() !== phone.trim();
  const phoneValid = phone.trim().length >= 10;

  const savePhone = async () => {
    const trimmed = phone.trim();
    if (!trimmed) {
      toast.error('Enter a valid phone number');
      return;
    }
    if (trimmed.length < 10) {
      toast.error('Phone number is too short');
      return;
    }
    if (!phoneChanged) {
      toast('Phone number is unchanged', { icon: 'ℹ️' });
      return;
    }
    setSavingPhone(true);
    const res = await updateProfile({ phone: trimmed });
    setSavingPhone(false);
    if (res.success) {
      toast.success('Phone number updated');
      setPhone(res.user?.phone || trimmed);
    } else {
      toast.error(res.error || 'Failed to update phone');
    }
  };

  const submitPasswordChange = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword) {
      toast.error('Enter your current password');
      return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setIsUpdatingPassword(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password updated successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm('Delete your account permanently? This cannot be undone.')) return;
    setIsDeleting(true);
    try {
      await authAPI.deleteAccount();
      toast.success('Account deleted');
      await logout();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
      setIsDeleting(false);
    }
  };

  if (!user) return null;

  const inputCls =
    'w-full px-4 py-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-blue-500 transition';

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{title}</h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Security, contact info, and account actions.
        </p>
      </div>

      <div className="space-y-4">
        <CollapsibleSection
          title="Account information"
          subtitle={user.email}
          icon={UserCircle}
          defaultOpen
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-[var(--bg-primary)]/60 border border-[var(--border-color)]">
              <Mail className="w-5 h-5 text-blue-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Email address
                </p>
                <p className="font-medium text-[var(--text-primary)] truncate">{user.email}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">Contact support to change email</p>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5 block">
                Phone number
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className={`${inputCls} pl-10`}
                  />
                </div>
                <button
                  type="button"
                  onClick={savePhone}
                  disabled={savingPhone || !phoneChanged || !phoneValid}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition shrink-0"
                >
                  {savingPhone ? (
                    <Loader className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    'Save phone'
                  )}
                </button>
              </div>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="Change password"
          subtitle="Verify current password, then set a new one"
          icon={Lock}
          defaultOpen={false}
        >
          <form onSubmit={submitPasswordChange} className="space-y-4 max-w-md">
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5" /> Current password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, currentPassword: e.target.value })
                }
                className={inputCls}
                placeholder="Enter current password"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5 block">
                New password
              </label>
              <input
                type="password"
                required
                autoComplete="new-password"
                minLength={6}
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                className={inputCls}
                placeholder="At least 6 characters"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5 block">
                Confirm new password
              </label>
              <input
                type="password"
                required
                autoComplete="new-password"
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, confirmPassword: e.target.value })
                }
                className={inputCls}
                placeholder="Repeat new password"
              />
            </div>
            <button
              type="submit"
              disabled={isUpdatingPassword}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold disabled:opacity-50 transition"
            >
              {isUpdatingPassword ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Update password
            </button>
          </form>
        </CollapsibleSection>

        {user.role !== 'admin' && (
          <CollapsibleSection
            title="Danger zone"
            subtitle="Permanently delete your account"
            icon={Shield}
            variant="danger"
            defaultOpen={false}
          >
            <p className="text-sm text-[var(--text-secondary)] mb-4">
              This removes your profile, cart, and access immediately. This action cannot be undone.
            </p>
            <button
              type="button"
              onClick={deleteAccount}
              disabled={isDeleting}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold disabled:opacity-50 transition"
            >
              {isDeleting ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
              Delete my account
            </button>
          </CollapsibleSection>
        )}
      </div>
    </div>
  );
};

export default AccountSettingsPage;
