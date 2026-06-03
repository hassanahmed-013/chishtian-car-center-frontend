import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import { Link } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Calendar, Camera, Loader, Save, CheckCircle, ChevronRight, ShoppingBag, Shield, HelpCircle, Edit2, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Profile = () => {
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
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  
  // Toggle for the edit form
  const [showEditForm, setShowEditForm] = useState(false);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
        gender: user.gender || 'male',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const [uploadProgress, setUploadProgress] = useState(0);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      setError(null);
      setUploadProgress(0);
      const data = new FormData();
      data.append('avatar', file);

      const config = {
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      };

      const res = await authAPI.uploadAvatar(data, config);
      if (res.data && res.data.user) {
        syncUser(res.data.user);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      let msg = err.response?.data?.message || 'Upload failed, please try again';
      if (err.message === 'Network Error') msg = 'Check your internet connection';
      if (msg.includes('File too large') || msg.includes('limit')) msg = 'Image must be under 10MB';
      setError(msg);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await updateProfile(formData);
      if (res.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
        setShowEditForm(false); // Close form on success
      } else {
        setError(res.error || 'Failed to update profile');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      
      {/* Centered Mobile-Style Container */}
      <div className="max-w-xl mx-auto p-4 sm:p-6 lg:p-8 pt-6">
        
        {/* Header */}
        <div className="flex items-center justify-center relative mb-8">
          <h1 className="text-lg font-bold text-[var(--text-primary)] tracking-wide">Profile</h1>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm text-center"
          >
            {error}
          </motion.div>
        )}

        {success && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-sm flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4" /> Profile updated successfully
          </motion.div>
        )}

        {/* Avatar & Name Section */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center mb-10"
        >
          <div className="relative mb-4">
            <div 
              className="w-28 h-28 rounded-full border-2 border-[var(--border-color)] shadow-xl overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center relative cursor-pointer"
              onClick={handleAvatarClick}
            >
              {uploading ? (
                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white z-10 backdrop-blur-sm">
                  <Loader className="w-5 h-5 animate-spin mb-1" />
                  {uploadProgress > 0 && <span className="text-[10px] font-bold">{uploadProgress}%</span>}
                </div>
              ) : (
                <>
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold text-white">{getInitials(user.name)}</span>
                  )}
                </>
              )}
            </div>
            {/* The Red Edit Pencil Icon */}
            {!uploading && (
              <button 
                onClick={handleAvatarClick}
                className="absolute bottom-1 right-1 w-8 h-8 bg-red-500 rounded-full border-2 border-[var(--bg-primary)] flex items-center justify-center text-white shadow-lg hover:bg-red-600 transition-colors z-20"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleAvatarChange} 
              accept="image/*" 
              className="hidden" 
            />
          </div>
          
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{user.name}</h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">{user.email}</p>
        </motion.div>

        {/* Menu List */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          {/* My Orders */}
          <Link to="/user/orders" className="flex items-center justify-between p-4 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl hover:bg-[var(--bg-primary)]/50 transition-colors group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="font-semibold text-[var(--text-primary)]">My Orders</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
          </Link>

          {/* Profile Edit Toggle */}
          <button 
            onClick={() => setShowEditForm(!showEditForm)}
            className="w-full flex items-center justify-between p-4 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl hover:bg-[var(--bg-primary)]/50 transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                <User className="w-5 h-5" />
              </div>
              <span className="font-semibold text-[var(--text-primary)]">Profile Edit</span>
            </div>
            <ChevronRight className={`w-5 h-5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-transform ${showEditForm ? 'rotate-90' : ''}`} />
          </button>

          {/* Collapsible Edit Form */}
          <AnimatePresence>
            {showEditForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 mb-3">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[var(--text-secondary)]">Full Name</label>
                        <div className="relative">
                          <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                          <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-transparent border border-[var(--border-color)] rounded-lg py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[var(--text-secondary)]">Phone Number</label>
                        <div className="relative">
                          <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                          <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full bg-transparent border border-[var(--border-color)] rounded-lg py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[var(--text-secondary)]">City</label>
                        <div className="relative">
                          <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                          <input type="text" name="city" value={formData.city} onChange={handleChange} className="w-full bg-transparent border border-[var(--border-color)] rounded-lg py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[var(--text-secondary)]">Date of Birth</label>
                        <div className="relative">
                          <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                          <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} className="w-full bg-transparent border border-[var(--border-color)] rounded-lg py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none style-color-scheme-dark" />
                        </div>
                      </div>

                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-semibold text-[var(--text-secondary)] block">Gender</label>
                        <div className="flex gap-3">
                          {['male', 'female', 'other'].map(g => (
                            <label key={g} className={`flex-1 text-center py-1.5 rounded border text-sm cursor-pointer transition-colors ${formData.gender === g ? 'bg-blue-500 border-blue-500 text-white' : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-gray-500'}`}>
                              <input type="radio" name="gender" value={g} checked={formData.gender === g} onChange={handleChange} className="hidden" />
                              <span className="capitalize">{g}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-semibold text-[var(--text-secondary)]">Address</label>
                        <textarea name="address" value={formData.address} onChange={handleChange} rows="2" className="w-full bg-transparent border border-[var(--border-color)] rounded-lg p-3 text-sm focus:border-blue-500 focus:outline-none resize-none"></textarea>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button type="submit" disabled={loading} className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded text-sm font-semibold transition-all disabled:opacity-50">
                        {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Settings */}
          <Link to="/user/warranties" className="flex items-center justify-between p-4 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl hover:bg-[var(--bg-primary)]/50 transition-colors group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <Shield className="w-5 h-5" />
              </div>
              <span className="font-semibold text-[var(--text-primary)]">My Warranties</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
          </Link>

          {/* Help Center */}
          <Link to="/contact" className="flex items-center justify-between p-4 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl hover:bg-[var(--bg-primary)]/50 transition-colors group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                <HelpCircle className="w-5 h-5" />
              </div>
              <span className="font-semibold text-[var(--text-primary)]">Help Center</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
          </Link>

        </motion.div>
        
      </div>
    </div>
  );
};

export default Profile;
