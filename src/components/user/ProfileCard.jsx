import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { User, Phone, MapPin, Edit3, Save, X, Camera } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';

const ProfileCard = () => {
  const { user, updateProfile, syncUser } = useAuth();
  const fileInputRef = useRef(null);
  
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    address: user?.address || '',
  });

  const calculateProfileCompletion = () => {
    let fields = [
      { key: 'name', label: 'name' }, 
      { key: 'email', label: 'email' }, 
      { key: 'phone', label: 'phone number' }, 
      { key: 'city', label: 'city' }, 
      { key: 'address', label: 'address' }, 
      { key: 'avatar', label: 'profile photo' }
    ];
    let filled = 0;
    let missingField = null;
    
    fields.forEach(field => {
      if (user?.[field.key] && user[field.key] !== '—') {
        filled++;
      } else if (!missingField) {
        missingField = field.label;
      }
    });
    
    const percentage = Math.round((filled / fields.length) * 100);
    const nextPercentage = Math.round(((filled + 1) / fields.length) * 100);
    
    return { percentage, missingField, nextPercentage };
  };
  
  const { percentage: profileCompletion, missingField, nextPercentage } = calculateProfileCompletion();

  const [uploadProgress, setUploadProgress] = useState(0);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    
    setAvatarLoading(true);
    setUploadProgress(0);
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const config = {
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      };

      const res = await authAPI.uploadAvatar(formData, config);
      syncUser(res.data.user);
      toast.success('Profile photo updated!');
    } catch (err) {
      let msg = err.response?.data?.message || 'Upload failed, please try again';
      if (err.message === 'Network Error') msg = 'Check your internet connection';
      if (msg.includes('File too large') || msg.includes('limit')) msg = 'Image must be under 10MB';
      toast.error(msg);
    } finally {
      setAvatarLoading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const result = await updateProfile(profileData);
    setSaving(false);
    if (result.success) {
      setEditMode(false);
      toast.success('Profile saved successfully');
    } else {
      toast.error(result.error || 'Failed to save profile');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay: 0.2 }}
      className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-6 h-full flex flex-col relative"
      style={{ boxShadow: '0 0 20px rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)' }}
    >
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <User className="w-4 h-4 text-blue-400" /> My Profile
        </h2>
        {!editMode ? (
          <button onClick={() => setEditMode(true)} className="p-2 rounded-lg hover:bg-[var(--bg-card)]/10 text-[var(--text-secondary)] hover:text-blue-400 transition" title="Edit Profile">
            <Edit3 className="w-4 h-4" />
          </button>
        ) : (
          <button onClick={() => {
            setEditMode(false);
            setProfileData({
              name: user?.name || '',
              phone: user?.phone || '',
              city: user?.city || '',
              address: user?.address || '',
            });
          }} className="p-2 rounded-lg hover:bg-[var(--bg-card)]/10 text-[var(--text-secondary)] hover:text-red-400 transition" title="Cancel">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex flex-col items-center mb-6">
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center border-4 border-[var(--bg-primary)] shadow-xl relative">
            {user?.avatar ? (
              <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-black text-white">{user?.name?.charAt(0).toUpperCase()}</span>
            )}
            
            {avatarLoading && uploadProgress > 0 && (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white">
                <span className="text-[10px] font-bold">{uploadProgress}%</span>
              </div>
            )}
          </div>
          <button onClick={() => fileInputRef.current?.click()}
            disabled={avatarLoading}
            className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 hover:bg-blue-500 rounded-full flex items-center justify-center transition shadow-lg border-2 border-[var(--bg-primary)]">
            {avatarLoading
              ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              : <Camera className="w-4 h-4 text-white" />
            }
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </div>

        {editMode ? (
          <input 
            value={profileData.name} 
            onChange={e => setProfileData({...profileData, name: e.target.value})}
            className="text-xl font-bold text-center bg-[var(--bg-card)]/10 border border-[var(--border-color)] rounded-lg px-2 py-1 mb-1 focus:border-blue-500 outline-none text-[var(--text-primary)]"
          />
        ) : (
          <h3 className="text-xl font-bold text-[var(--text-primary)]">{user?.name}</h3>
        )}
        <p className="text-[var(--text-secondary)] text-sm">{user?.email}</p>
        <span className="mt-2 text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full uppercase tracking-widest font-bold">
          {user?.role}
        </span>
      </div>

      {/* Profile Progress */}
      <div className="mb-6 bg-[var(--bg-card)]/3 p-4 rounded-xl border border-[var(--border-color)]">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Profile Completeness</span>
          <span className="text-xs font-bold text-blue-400">{profileCompletion}%</span>
        </div>
        <div className="w-full bg-[var(--border-color)] rounded-full h-1.5 mb-2 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-cyan-400 h-1.5 rounded-full transition-all duration-500" style={{ width: `${profileCompletion}%` }}></div>
        </div>
        {missingField && (
          <p className="text-[10px] text-[var(--text-secondary)] mt-1">
            Add {missingField} to reach {nextPercentage}%
          </p>
        )}
      </div>

      <div className="space-y-4 flex-grow">
        {editMode ? (
          <div className="space-y-3">
            {[
              { label: 'Phone', field: 'phone', icon: Phone },
              { label: 'City', field: 'city', icon: MapPin },
              { label: 'Address', field: 'address', icon: MapPin },
            ].map(({ label, field, icon: Icon }) => (
              <div key={field}>
                <div className="relative">
                  <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                  <input value={profileData[field]} onChange={(e) => setProfileData({ ...profileData, [field]: e.target.value })}
                    placeholder={label}
                    className="w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl pl-10 pr-3 py-2 text-[var(--text-primary)] text-sm focus:outline-none focus:border-blue-500/60 transition" />
                </div>
              </div>
            ))}
            <button onClick={handleSave} disabled={saving}
              className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-white text-sm font-bold transition shadow-lg shadow-emerald-500/20 disabled:opacity-50">
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {[
              { value: user?.phone || 'No phone added', icon: Phone },
              { value: user?.city || 'No city added', icon: MapPin },
              { value: user?.address || 'No address added', icon: MapPin },
            ].map(({ value, icon: Icon }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-card)]/5 flex items-center justify-center border border-[var(--border-color)] shrink-0">
                  <Icon className="w-4 h-4 text-[var(--text-secondary)]" />
                </div>
                <p className={`text-sm ${value.includes('No ') ? 'text-slate-500 italic' : 'text-[var(--text-primary)]'}`}>{value}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ProfileCard;
