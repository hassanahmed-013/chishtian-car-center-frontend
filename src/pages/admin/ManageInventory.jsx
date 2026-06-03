import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Package, Edit, Trash2, X, AlertTriangle, Camera, ImagePlus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const fadeUp = (delay = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay } });

const ManageInventory = () => {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPart, setEditingPart] = useState(null);
  const [formData, setFormData] = useState({
    name: '', partNumber: '', category: 'engine', quantity: '', minStockLevel: '',
    price: '', costPrice: '', description: ''
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const fileInputRef = useRef(null);

  

  useEffect(() => { 
    let isMounted = true;
    const initFetch = async () => {
      try {
        const res = await api.get('/inventory/parts');
        if (isMounted) setParts(res.data || []);
      } catch {
        if (isMounted) {
          try { toast.error('Failed to load parts'); } catch (e) {}
          setParts([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    initFetch();
    return () => { isMounted = false; };
  }, []);

  const fetchParts = async () => {
    try {
      const res = await api.get('/inventory/parts');
      setParts(res.data || []);
    } catch {
      try { toast.error('Failed to load parts'); } catch (e) {}
      setParts([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let savedPart;
      if (editingPart) {
        const res = await api.put(`/inventory/parts/${editingPart._id}`, formData);
        savedPart = res.data;
        toast.success('Part updated!');
      } else {
        const res = await api.post('/inventory/parts', formData);
        savedPart = res.data;
        toast.success('Part added to inventory!');
      }

      // Upload images if any were selected — wait for completion before refreshing
      if (imageFiles.length > 0 && savedPart?._id) {
        setUploadingImages(true);
        try {
          const imgData = new FormData();
          imageFiles.forEach(f => imgData.append('images', f));
          await api.post(`/inventory/parts/${savedPart._id}/images`, imgData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          toast.success('Images uploaded!');
        } catch (imgErr) {
          toast.error('Part saved but image upload failed');
        } finally {
          setUploadingImages(false);
        }
      }

      // Refresh AFTER everything (including images) is done
      await fetchParts();
      setShowModal(false);
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save part');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this part?')) return;
    try {
      await api.delete(`/inventory/parts/${id}`);
      toast.success('Part deleted!');
      fetchParts();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleEdit = (part) => {
    setEditingPart(part);
    setFormData({
      name: part.name || '', partNumber: part.partNumber || '', category: part.category || 'engine',
      quantity: part.quantity || '', minStockLevel: part.minStockLevel || '',
      price: part.price || '', costPrice: part.costPrice || '', description: part.description || ''
    });
    setImageFiles([]);
    setImagePreviews(part.images || []);
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingPart(null);
    setFormData({ name: '', partNumber: '', category: 'engine', quantity: '', minStockLevel: '', price: '', costPrice: '', description: '' });
    setImageFiles([]);
    setImagePreviews([]);
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setImageFiles(prev => [...prev, ...files]);
    const previews = files.map(f => URL.createObjectURL(f));
    setImagePreviews(prev => [...prev, ...previews]);
  };

  const removePreview = (idx) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== idx));
    // Only remove from imageFiles if it's a new file (not an existing URL)
    const existingCount = editingPart?.images?.length || 0;
    if (idx >= existingCount) {
      setImageFiles(prev => prev.filter((_, i) => i !== (idx - existingCount)));
    }
  };

  const filtered = parts.filter(p =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.partNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStock = parts.filter(p => p.quantity <= p.minStockLevel);
  const totalValue = parts.reduce((sum, p) => sum + (p.quantity * p.price || 0), 0);

  const categoryColors = {
    engine: 'bg-blue-500/10 text-blue-400',
    brakes: 'bg-red-500/10 text-red-400',
    electrical: 'bg-yellow-500/10 text-yellow-400',
    body: 'bg-purple-500/10 text-purple-400',
    tires: 'bg-emerald-500/10 text-emerald-400',
    other: 'bg-slate-500/10 text-[var(--text-secondary)]',
  };

  return (
    <div className="p-6 space-y-6">
      <motion.div {...fadeUp(0)} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Inventory</h1>
          <p className="text-[var(--text-secondary)] text-sm mt-0.5">Manage parts and stock levels</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-[var(--text-primary)] px-4 py-2.5 rounded-xl text-sm font-semibold transition shadow-[0_0_20px_rgba(59,130,246,0.3)]"
        >
          <Plus className="w-4 h-4" /> Add Part
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Parts', value: parts.length, color: 'text-blue-400' },
          { label: 'Low Stock', value: lowStock.length, color: 'text-red-400' },
          { label: 'Total Items', value: parts.reduce((s, p) => s + (p.quantity || 0), 0), color: 'text-emerald-400' },
          { label: 'Stock Value', value: `PKR ${(totalValue / 1000).toFixed(0)}K`, color: 'text-cyan-400' },
        ].map((s, i) => (
          <motion.div key={s.label} {...fadeUp(i * 0.05)} className="bg-[#111827] border border-[var(--border-color)] rounded-2xl p-4">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <motion.div {...fadeUp(0.2)} className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          <p className="text-sm text-red-300">
            <span className="font-bold">{lowStock.length} parts</span> are below minimum stock level: {lowStock.map(p => p.name).join(', ')}
          </p>
        </motion.div>
      )}

      {/* Search */}
      <motion.div {...fadeUp(0.25)} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
        <input
          type="text"
          placeholder="Search parts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#111827] border border-[var(--border-color)] rounded-xl pl-11 pr-4 py-3 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition"
        />
      </motion.div>

      {/* Table */}
      <motion.div {...fadeUp(0.3)} className="bg-[#111827] border border-[var(--border-color)] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <div className="table-responsive-wrapper">
<table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border-color)]">
                <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Part</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Category</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Stock</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Cost Price</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Selling Price</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Stock Value</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/3">
              {filtered.map((part, i) => {
                const isLow = part.quantity <= part.minStockLevel;
                return (
                  <motion.tr key={part._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="hover:bg-[var(--bg-card)]/2 transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-blue-600/20 flex items-center justify-center shrink-0">
                          {part.images?.[0]
                            ? <img src={part.images[0]} alt={part.name} className="w-full h-full object-cover" />
                            : <Package className="w-4 h-4 text-blue-400" />
                          }
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">{part.name}</p>
                          <p className="text-xs text-[var(--text-secondary)]">{part.partNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs px-2 py-1 rounded-lg font-medium capitalize ${categoryColors[part.category] || categoryColors.other}`}>
                        {part.category}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold ${isLow ? 'text-red-400' : 'text-[var(--text-primary)]'}`}>{part.quantity}</span>
                        {isLow && <AlertTriangle className="w-3.5 h-3.5 text-red-400" />}
                        <span className="text-xs text-slate-600">/ min {part.minStockLevel}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-orange-400">
                        {part.costPrice ? `PKR ${part.costPrice.toLocaleString()}` : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-slate-300">PKR {part.price?.toLocaleString()}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm font-semibold text-cyan-400">
                        PKR {((part.quantity || 0) * (part.price || 0)).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleEdit(part)} className="p-1.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(part._id)} className="p-1.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
</div>
        </div>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-600">
            <Package className="w-10 h-10 mb-3" />
            <p className="text-sm">No parts found. Add your first part!</p>
          </div>
        )}
      </motion.div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-[#111827] border border-[var(--border-color)] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">{editingPart ? 'Edit Part' : 'Add Part'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'name', placeholder: 'Part Name *', required: true },
                  { key: 'partNumber', placeholder: 'Part Number' },
                  { key: 'quantity', placeholder: 'Quantity *', type: 'number', required: true },
                  { key: 'minStockLevel', placeholder: 'Min Stock Level', type: 'number' },
                  { key: 'costPrice', placeholder: 'Cost Price (PKR)', type: 'number' },
                  { key: 'price', placeholder: 'Selling Price (PKR) *', type: 'number', required: true }
                ].map(({ key, placeholder, type = 'text', required }) => (
                  <input key={key} type={type} placeholder={placeholder} required={required}
                    value={formData[key]}
                    onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                    className="bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition"
                  />
                ))}
                <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-blue-500/50 transition">
                  {['engine', 'brakes', 'electrical', 'body', 'tires', 'other'].map(c => (
                    <option key={c} value={c} className="bg-[#111827] capitalize">{c}</option>
                  ))}
                </select>
              </div>
              <textarea placeholder="Description" value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                className="w-full bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition resize-none"
              />

              {/* Image Upload */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2 uppercase tracking-wide">
                  Part Images (up to 5)
                </label>
                {/* Preview grid */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 mb-2">
                    {imagePreviews.map((src, idx) => (
                      <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden bg-[var(--bg-card)]/5 border border-[var(--border-color)]">
                        <img src={src} alt="" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => removePreview(idx)}
                          className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                          <X className="w-3 h-3 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <button type="button" onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-[var(--border-color)] hover:border-blue-500/50 rounded-xl text-sm text-[var(--text-secondary)] hover:text-blue-400 transition">
                  <ImagePlus className="w-4 h-4" />
                  {imagePreviews.length > 0 ? 'Add More Images' : 'Upload Images'}
                </button>
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp"
                  multiple className="hidden" onChange={handleImageSelect} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-color)] transition text-sm font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={uploadingImages}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-[var(--text-primary)] text-sm font-semibold transition disabled:opacity-50">
                  {uploadingImages ? 'Uploading Images...' : editingPart ? 'Update' : 'Add Part'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ManageInventory;
