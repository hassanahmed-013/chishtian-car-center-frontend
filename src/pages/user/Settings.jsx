import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Moon, Sun, Shield, Trash2, Save, CheckCircle, Loader, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user, updateProfile, logout } = useAuth();
  
  // Collapsible state
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // Password State
  const [passwords, setPasswords] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Preferences State
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    // Check initial dark mode state
    setIsDarkMode(document.documentElement.classList.contains('dark'));
  }, []);

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleThemeToggle = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  };

  const submitPasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    
    if (passwords.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await updateProfile({ password: passwords.newPassword });
      if (res.success) {
        toast.success("Password updated successfully!");
        setPasswordSuccess(true);
        setPasswords({ newPassword: '', confirmPassword: '' });
        setShowPasswordForm(false);
        setTimeout(() => setPasswordSuccess(false), 3000);
      } else {
        toast.error(res.error || "Failed to update password");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const deleteAccount = async () => {
    if (window.confirm("Are you absolutely sure you want to delete your account? This action cannot be undone.")) {
      setIsDeleting(true);
      const toastId = toast.loading("Deleting your account...");
      try {
        await authAPI.deleteAccount();
        toast.success("Account deleted successfully.", { id: toastId });
        await logout();
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to delete account.", { id: toastId });
        setIsDeleting(false);
      }
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 pt-6">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-wide">Account Settings</h1>
          <p className="text-[var(--text-secondary)] mt-1">Manage your security and preferences.</p>
        </div>

        <div className="space-y-6">
          
          {/* Security & Password */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl shadow-sm overflow-hidden"
          >
            {passwordSuccess && (
              <div className="m-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-sm flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Password updated securely.
              </div>
            )}

            <button 
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="w-full flex items-center justify-between p-6 hover:bg-[var(--bg-primary)]/50 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">Change Password</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Update your account security password</p>
                </div>
              </div>
              <ChevronRight className={`w-5 h-5 text-[var(--text-secondary)] transition-transform ${showPasswordForm ? 'rotate-90' : ''}`} />
            </button>
            
            <AnimatePresence>
              {showPasswordForm && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-[var(--border-color)]"
                >
                  <form onSubmit={submitPasswordChange} className="p-6 space-y-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">New Password</label>
                      <input 
                        type="password" name="newPassword" required
                        value={passwords.newPassword} onChange={handlePasswordChange}
                        className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                        placeholder="Enter new password"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Confirm New Password</label>
                      <input 
                        type="password" name="confirmPassword" required
                        value={passwords.confirmPassword} onChange={handlePasswordChange}
                        className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                        placeholder="Confirm new password"
                      />
                    </div>

                    <button 
                      type="submit" disabled={isUpdatingPassword}
                      className="mt-2 flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white rounded-xl font-semibold transition-all"
                    >
                      {isUpdatingPassword ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Update Password
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Theme Preferences */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl shadow-sm"
          >
            <label className="flex items-center justify-between p-6 rounded-2xl hover:bg-[var(--bg-primary)]/50 transition cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                  {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-bold text-lg text-[var(--text-primary)]">Dark Theme</h4>
                  <p className="text-xs text-[var(--text-secondary)]">Experience the app in dark mode.</p>
                </div>
              </div>
              <div className="relative inline-block w-12 mr-2 align-middle select-none transition duration-200 ease-in">
                <input type="checkbox" checked={isDarkMode} onChange={handleThemeToggle} className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer" style={{ right: isDarkMode ? 0 : '1.5rem', borderColor: isDarkMode ? '#3b82f6' : '#4b5563' }}/>
                <div className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer ${isDarkMode ? 'bg-blue-500' : 'bg-gray-600'}`}></div>
              </div>
            </label>
          </motion.div>

          {/* Danger Zone */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                <Shield className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-red-500">Danger Zone</h2>
            </div>
            <p className="text-sm text-[var(--text-secondary)] mb-4">
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <button 
              onClick={deleteAccount} 
              disabled={isDeleting}
              className="flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-800 disabled:opacity-50 text-white rounded-xl font-semibold transition-all shadow-lg shadow-red-500/20"
            >
              {isDeleting ? <Loader className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              {isDeleting ? 'Deleting...' : 'Delete Account'}
            </button>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default Settings;
