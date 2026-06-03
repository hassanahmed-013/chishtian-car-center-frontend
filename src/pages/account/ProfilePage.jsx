import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import {
  User,
  Phone,
  MapPin,
  Calendar,
  Camera,
  Loader,
  Save,
  Edit2,
  Mail,
  IdCard,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CollapsibleSection from '../../components/ui/CollapsibleSection';

const ProfilePage = ({ title = 'My Profile' }) => {
  const { user, updateProfile, syncUser } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    dateOfBirth: '',
    gender: 'male',
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const refreshProfile = async () => {
      try {
        const res = await authAPI.getMe();
        if (res.data) syncUser(res.data);
      } catch {
        /* ignore */
      }
    };
    refreshProfile();
  }, []);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        dateOfBirth: user.dateOfBirth
          ? new Date(user.dateOfBirth).toISOString().split('T')[0]
          : '',
        gender: user.gender || 'male',
      });
    }
  }, [user]);

  const getInitials = (name) =>
    (name || 'U')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    setUploading(true);
    setUploadProgress(0);
    try {
      const data = new FormData();
      data.append('avatar', file);
      const res = await authAPI.uploadAvatar(data, {
        onUploadProgress: (ev) => {
          if (ev.total) setUploadProgress(Math.round((ev.loaded * 100) / ev.total));
        },
      });
      if (res.data?.user) {
        syncUser(res.data.user);
        toast.success('Profile photo updated');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }
    setLoading(true);
    const payload = {
      ...formData,
      name: formData.name.trim(),
      phone: formData.phone?.trim(),
      city: formData.city?.trim(),
      address: formData.address?.trim(),
      dateOfBirth: formData.dateOfBirth || undefined,
    };
    const res = await updateProfile(payload);
    setLoading(false);
    if (res.success) toast.success('Profile saved');
    else toast.error(res.error || 'Failed to save');
  };

  if (!user) return null;

  const inputCls =
    'w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl py-2.5 pl-10 pr-3 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition';

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{title}</h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Update your photo and personal details.
        </p>
      </div>

      <CollapsibleSection
        title="Profile photo"
        subtitle="Click to upload · JPG, PNG, WEBP · max 5MB"
        icon={Camera}
        defaultOpen
      >
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-blue-500/30 shadow-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center relative group"
            >
              {uploading ? (
                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white z-10">
                  <Loader className="w-6 h-6 animate-spin mb-1" />
                  {uploadProgress > 0 && (
                    <span className="text-xs font-bold">{uploadProgress}%</span>
                  )}
                </div>
              ) : user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-bold text-white">{getInitials(user.name)}</span>
              )}
              <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                <Camera className="w-7 h-7 text-white" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 w-9 h-9 bg-blue-600 rounded-full border-4 border-[var(--bg-card)] flex items-center justify-center text-white shadow-lg hover:bg-blue-500"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">{user.name}</h2>
            <p className="text-sm text-[var(--text-secondary)] flex items-center justify-center sm:justify-start gap-1 mt-1">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{user.email}</span>
            </p>
            <span className="mt-2 inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border bg-blue-500/10 text-blue-400 border-blue-500/30">
              {user.role}
            </span>
          </div>
        </div>
      </CollapsibleSection>

      <div className="mt-4">
        <CollapsibleSection
          title="Personal information"
          subtitle="Name, contact, location, and other details"
          icon={IdCard}
          defaultOpen
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Full name
                </label>
                <div className="relative mt-1.5">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    className={inputCls}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">Phone</label>
                <div className="relative mt-1.5">
                  <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    className={inputCls}
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">City</label>
                <div className="relative mt-1.5">
                  <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    className={inputCls}
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Date of birth
                </label>
                <div className="relative mt-1.5">
                  <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="date"
                    className={inputCls}
                    value={formData.dateOfBirth}
                    onChange={(e) =>
                      setFormData({ ...formData, dateOfBirth: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Address
                </label>
                <textarea
                  rows={2}
                  className="w-full mt-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-3 text-sm text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-2">
                  Gender
                </label>
                <div className="flex gap-2">
                  {['male', 'female', 'other'].map((g) => (
                    <label
                      key={g}
                      className={`flex-1 text-center py-2.5 rounded-xl border text-sm cursor-pointer capitalize transition ${
                        formData.gender === g
                          ? 'bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-600/25'
                          : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-blue-500/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={formData.gender === g}
                        onChange={(e) =>
                          setFormData({ ...formData, gender: e.target.value })
                        }
                        className="hidden"
                      />
                      {g}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold disabled:opacity-50 transition shadow-lg shadow-blue-600/20"
            >
              {loading ? (
                <Loader className="w-5 h-5 animate-spin" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              Save profile
            </button>
          </form>
        </CollapsibleSection>
      </div>
    </div>
  );
};

export default ProfilePage;
