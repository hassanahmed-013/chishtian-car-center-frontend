import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit, Trash2, Search, Car as CarIcon, X,
  Upload, FileText, ShieldCheck, ExternalLink, Loader2
} from 'lucide-react';
import { carsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  title: '', brand: '', model: '', year: '', costPrice: '', price: '',
  engineType: '', transmission: '', fuelType: '', mileage: '',
  color: '', chassisNumber: '', engineNumber: '',
  description: '', status: 'available', images: [], features: '',
  warrantyYears: '1'
};

const iCls = "w-full rounded-xl px-4 py-2.5 text-sm";
const sCls = "w-full rounded-xl px-4 py-2.5 text-sm";
const lCls = "block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5";

// ── Verified badge ────────────────────────────────────────────────────────────
const VerifiedBadge = ({ url }) => (
  <a href={url} target="_blank" rel="noopener noreferrer"
    className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-full text-[10px] font-bold hover:bg-emerald-500/25 transition"
    title="View Inspection Report PDF">
    <ShieldCheck className="w-3 h-3" /> Verified
  </a>
);

const ManageCars = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [imagePreview, setImagePreview] = useState([]);
  const [imageUploading, setImageUploading] = useState(false);
  const [reportUploading, setReportUploading] = useState(false);
  const [reportInfo, setReportInfo] = useState(null); // { url, publicId }
  const fileInputRef = useRef(null);
  const reportInputRef = useRef(null);

  const [imageFiles, setImageFiles] = useState([]); // Store raw files
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => { 
    let isMounted = true;
    const initFetch = async () => {
      try { 
        const res = await carsAPI.getAll(); 
        if (isMounted) setCars(res.data || []); 
      }
      catch { 
        if (isMounted) toast.error('Failed to load cars'); 
      }
      finally { 
        if (isMounted) setLoading(false); 
      }
    };
    initFetch();
    return () => { isMounted = false; };
  }, []);

  const fetchCars = async () => {
    try { const res = await carsAPI.getAll(); setCars(res.data || []); }
    catch { toast.error('Failed to load cars'); }
  };

  // ── Image preview generation ────────────────────────────────────────────────
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    
    const validFiles = [];
    const previews = [];
    
    files.forEach(f => {
      if (f.size > 5 * 1024 * 1024) {
        toast.error(`${f.name} exceeds 5MB`);
      } else {
        validFiles.push(f);
        previews.push(URL.createObjectURL(f));
      }
    });

    if (validFiles.length > 0) {
      setImageFiles(prev => [...prev, ...validFiles]);
      setImagePreview(prev => [...prev, ...previews]);
    }
    e.target.value = '';
  };

  const removeImage = (idx) => {
    // Note: if idx < formData.images.length, it's an existing image being removed
    // We would need more complex logic to actually delete existing images, 
    // but for now we just remove it from the preview array
    if (idx < (editingCar?.images?.length || 0)) {
       setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }));
    } else {
       const newFileIdx = idx - (editingCar?.images?.length || 0);
       setImageFiles(prev => prev.filter((_, i) => i !== newFileIdx));
    }
    setImagePreview(prev => prev.filter((_, i) => i !== idx));
  };

  // ── PDF inspection report upload ────────────────────────────────────────────
  const handleReportUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { toast.error('Only PDF files are allowed'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('PDF must be under 10MB'); return; }

    if (!editingCar) {
      toast.error('Save the car first, then upload the inspection report');
      return;
    }

    setReportUploading(true);
    try {
      const data = new FormData();
      data.append('inspectionReport', file);
      const res = await carsAPI.uploadReport(editingCar._id, data);
      setReportInfo({ url: res.data.url, publicId: res.data.publicId });
      setCars(prev => prev.map(c => c._id === editingCar._id
        ? { ...c, inspectionReport: { url: res.data.url, publicId: res.data.publicId, uploadedAt: new Date() } }
        : c
      ));
      toast.success('Inspection report uploaded!');
    } catch (err) { toast.error(err.response?.data?.message || 'PDF upload failed'); }
    finally { setReportUploading(false); e.target.value = ''; }
  };

  const handleRemoveReport = async () => {
    if (!editingCar || !reportInfo?.url) return;
    if (!window.confirm('Remove the inspection report?')) return;
    try {
      await carsAPI.deleteReport(editingCar._id);
      setReportInfo(null);
      setCars(prev => prev.map(c => c._id === editingCar._id
        ? { ...c, inspectionReport: { url: '', publicId: '' } } : c
      ));
      toast.success('Report removed');
    } catch { toast.error('Failed to remove report'); }
  };

  // ── Form submit ─────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price) { toast.error('Title and price are required'); return; }
    setSaving(true);
    setUploadProgress(0);
    try {
      const data = new FormData();
      
      // Append all text fields
      Object.keys(formData).forEach(key => {
        if (key === 'features') {
          const featuresArray = formData.features ? formData.features.split(',').map(f => f.trim()).filter(Boolean) : [];
          featuresArray.forEach(f => data.append('features[]', f)); // or handle differently based on backend parsing
          // Our backend is expecting req.body.features so we can send it as JSON string or multiple fields
          data.append('features', JSON.stringify(featuresArray));
        } else if (key === 'images') {
           formData.images.forEach(img => data.append('images', img)); // Keep existing images (urls)
        } else {
          data.append(key, formData[key]);
        }
      });

      // Append new image files
      imageFiles.forEach(file => {
        data.append('images', file);
      });

      const config = {
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      };

      if (editingCar) {
        await carsAPI.update(editingCar._id, data, config);
        toast.success('Car updated!');
      } else {
        await carsAPI.create(data, config);
        toast.success('Car added! Open Edit to upload inspection report.');
      }
      fetchCars(); closeModal();
    } catch (err) {
      let msg = err.response?.data?.message || 'Upload failed, please try again';
      if (err.message === 'Network Error') msg = 'Check your internet connection';
      if (msg.includes('File too large') || msg.includes('limit')) msg = 'Image must be under 10MB';
      toast.error(msg);
    }
    finally { setSaving(false); setUploadProgress(0); }
  };

  const handleEdit = (car) => {
    setEditingCar(car);
    setFormData({
      title: car.title || '', brand: car.brand || '', model: car.model || '',
      year: car.year || '', costPrice: car.costPrice || '', price: car.price || '',
      engineType: car.engineType || '', transmission: car.transmission || '',
      fuelType: car.fuelType || '', mileage: car.mileage || '', color: car.color || '',
      chassisNumber: car.chassisNumber || '', engineNumber: car.engineNumber || '',
      description: car.description || '', status: car.status || 'available',
      images: car.images || [], features: (car.features || []).join(', '),
      warrantyYears: car.warrantyYears || '1'
    });
    setImagePreview(car.images || []);
    setImageFiles([]); // Reset raw files
    setReportInfo(car.inspectionReport?.url ? { url: car.inspectionReport.url, publicId: car.inspectionReport.publicId } : null);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this car?')) return;
    try { await carsAPI.delete(id); toast.success('Car deleted'); fetchCars(); }
    catch { toast.error('Failed to delete'); }
  };

  const closeModal = () => {
    setShowModal(false); setEditingCar(null);
    setFormData(EMPTY_FORM); setImagePreview([]); setImageFiles([]); setReportInfo(null);
  };

  const set = (f) => (e) => setFormData({ ...formData, [f]: e.target.value });

  const filtered = cars.filter(c =>
    c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.model?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">Manage Cars</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-0.5">{cars.length} cars · {cars.filter(c => c.inspectionReport?.url).length} verified</p>
          </div>
          <button onClick={() => { closeModal(); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 text-[var(--text-primary)] rounded-xl text-sm font-semibold shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition">
            <Plus className="w-4 h-4" /> Add Car
          </button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input type="text" placeholder="Search cars..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-primary)', pointerEvents: 'all' }}
            className="w-full rounded-xl pl-11 pr-4 py-3 text-sm" />
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(car => (
              <motion.div key={car._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden hover:border-[var(--border-color)] transition">
                <div className="h-44 bg-gradient-to-br from-blue-900/30 to-slate-800 relative overflow-hidden">
                  {car.images?.[0]
                    ? <img src={car.images[0]} alt={car.title} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center"><CarIcon className="w-14 h-14 text-slate-600" /></div>
                  }
                  {/* Status badge */}
                  <span className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    car.status === 'available' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                    car.status === 'sold' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                    'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                  }`}>{car.status}</span>
                  {/* Verified badge — shown if inspection report exists */}
                  {car.inspectionReport?.url && (
                    <div className="absolute top-3 left-3">
                      <VerifiedBadge url={car.inspectionReport.url} />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="text-[var(--text-primary)] font-bold truncate">{car.title}</h3>
                  </div>
                  <p className="text-[var(--text-secondary)] text-xs">{car.brand} {car.model} {car.year && `· ${car.year}`}</p>
                  {/* Inspection report link in card */}
                  {car.inspectionReport?.url && (
                    <a href={car.inspectionReport.url} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] text-emerald-400 hover:text-emerald-300 transition mt-1">
                      <FileText className="w-3 h-3" /> View Inspection Report
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                  <p className="text-blue-400 font-bold text-lg mt-2">PKR {car.price?.toLocaleString()}</p>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => handleEdit(car)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/20 text-blue-400 rounded-xl text-xs font-semibold transition">
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button onClick={() => handleDelete(car._id)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/20 text-red-400 rounded-xl text-xs font-semibold transition">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-20">
            <CarIcon className="w-16 h-16 text-slate-700 mx-auto mb-3" />
            <p className="text-[var(--text-secondary)]">{cars.length === 0 ? 'No cars yet. Add your first car!' : 'No cars match your search.'}</p>
          </div>
        )}
      </div>

      {/* ── Modal ── */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[1000] p-4 modal-overlay pointer-events-auto">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto modal-content pointer-events-auto relative z-[1001]">
              <div className="flex justify-between items-center p-6 border-b border-[var(--border-color)]">
                <h2 className="text-lg font-black text-[var(--text-primary)]">{editingCar ? 'Edit Car' : 'Add New Car'}</h2>
                <button onClick={closeModal} className="p-2 rounded-xl hover:bg-[var(--bg-card)]/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">

                {/* ── Section: Car Images ── */}
                <div className="bg-[var(--bg-card)]/3 border border-[var(--border-color)] rounded-xl p-4">
                  <label className={lCls}>Car Photos</label>
                  <div className="flex flex-wrap gap-3 mb-3">
                    {imagePreview.map((src, i) => (
                      <div key={i} className="relative w-24 h-20 rounded-xl overflow-hidden border border-[var(--border-color)]">
                        <img src={src} alt="" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => removeImage(i)}
                          className="absolute top-1 right-1 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center">
                          <X className="w-3 h-3 text-[var(--text-primary)]" />
                        </button>
                      </div>
                    ))}
                    <button type="button" onClick={() => fileInputRef.current?.click()}
                      className="w-24 h-20 border-2 border-dashed border-[var(--border-color)] rounded-xl flex flex-col items-center justify-center gap-1 hover:border-blue-500/50 transition text-[var(--text-secondary)] hover:text-blue-400">
                      {imageUploading
                        ? <Loader2 className="w-5 h-5 animate-spin" />
                        : <><Upload className="w-5 h-5" /><span className="text-xs">Photos</span></>
                      }
                    </button>
                    <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
                  </div>
                  <p className="text-xs text-slate-600">JPG/PNG/WebP · Max 5MB each · First image = thumbnail</p>
                </div>

                {/* ── Section: Inspection Report PDF ── */}
                <div className="bg-[var(--bg-card)]/3 border border-[var(--border-color)] rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <label className={lCls + ' mb-0'}>Inspection Report (PDF)</label>
                      <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                        {editingCar ? 'Upload a PDF to show the Verified badge on this car' : 'Save the car first, then upload the report'}
                      </p>
                    </div>
                    {reportInfo?.url && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-full text-xs font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified
                      </span>
                    )}
                  </div>

                  {reportInfo?.url ? (
                    <div className="flex items-center gap-3 p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                      <FileText className="w-8 h-8 text-emerald-400 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">Inspection Report</p>
                        <p className="text-xs text-[var(--text-secondary)] truncate">{reportInfo.url}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <a href={reportInfo.url} target="_blank" rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-emerald-600/15 text-emerald-400 hover:bg-emerald-600/25 transition" title="View PDF">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button type="button" onClick={handleRemoveReport}
                          className="p-2 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 transition" title="Remove report">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button type="button"
                      onClick={() => editingCar ? reportInputRef.current?.click() : toast.error('Save the car first, then upload the report')}
                      disabled={reportUploading || !editingCar}
                      className={`w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed rounded-xl text-sm font-semibold transition ${
                        editingCar
                          ? 'border-emerald-500/30 text-emerald-400 hover:border-emerald-500/60 hover:bg-emerald-500/5'
                          : 'border-[var(--border-color)] text-slate-600 cursor-not-allowed'
                      }`}>
                      {reportUploading
                        ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading PDF...</>
                        : <><FileText className="w-4 h-4" /> {editingCar ? 'Upload Inspection Report PDF' : 'Save car first to upload report'}</>
                      }
                    </button>
                  )}
                  <input ref={reportInputRef} type="file" accept="application/pdf" className="hidden" onChange={handleReportUpload} />
                  <p className="text-xs text-slate-600 mt-2">PDF only · Max 10MB · Stored securely on Cloudinary</p>
                </div>

                {/* ── Car Details ── */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className={lCls}>Title *</label>
                    <input type="text" value={formData.title} onChange={set('title')} placeholder="e.g. Toyota Corolla 2022" className={iCls} required />
                  </div>
                  <div><label className={lCls}>Brand</label><input type="text" value={formData.brand} onChange={set('brand')} placeholder="Toyota" className={iCls} /></div>
                  <div><label className={lCls}>Model</label><input type="text" value={formData.model} onChange={set('model')} placeholder="Corolla" className={iCls} /></div>
                  <div><label className={lCls}>Year</label><input type="number" value={formData.year} onChange={set('year')} placeholder="2022" className={iCls} /></div>
                  <div><label className={lCls}>Color</label><input type="text" value={formData.color} onChange={set('color')} placeholder="White" className={iCls} /></div>
                  <div><label className={lCls}>Cost Price (PKR)</label><input type="number" value={formData.costPrice} onChange={set('costPrice')} placeholder="Purchase cost" className={iCls} /></div>
                  <div><label className={lCls}>Selling Price (PKR) *</label><input type="number" value={formData.price} onChange={set('price')} placeholder="2500000" className={iCls} required /></div>
                  <div><label className={lCls}>Mileage (km)</label><input type="number" value={formData.mileage} onChange={set('mileage')} placeholder="0" className={iCls} /></div>
                  <div><label className={lCls}>Engine Type</label><input type="text" value={formData.engineType} onChange={set('engineType')} placeholder="1.8L 4-Cylinder" className={iCls} /></div>
                  <div>
                    <label className={lCls}>Transmission</label>
                    <select value={formData.transmission} onChange={set('transmission')} className={sCls}>
                      <option value="">Select</option><option value="Automatic">Automatic</option><option value="Manual">Manual</option>
                    </select>
                  </div>
                  <div>
                    <label className={lCls}>Fuel Type</label>
                    <select value={formData.fuelType} onChange={set('fuelType')} className={sCls}>
                      <option value="">Select</option><option value="Petrol">Petrol</option><option value="Diesel">Diesel</option>
                      <option value="Hybrid">Hybrid</option><option value="Electric">Electric</option><option value="CNG">CNG</option>
                    </select>
                  </div>
                  <div><label className={lCls}>Chassis / VIN No.</label><input type="text" value={formData.chassisNumber} onChange={set('chassisNumber')} placeholder="ABC123XYZ456" className={iCls} /></div>
                  <div><label className={lCls}>Engine Number</label><input type="text" value={formData.engineNumber} onChange={set('engineNumber')} placeholder="ENG-001234" className={iCls} /></div>
                  <div>
                    <label className={lCls}>Warranty (Years)</label>
                    <select value={formData.warrantyYears} onChange={set('warrantyYears')} className={sCls}>
                      <option value="0">No Warranty</option>
                      <option value="1">1 Year</option>
                      <option value="2">2 Years</option>
                      <option value="3">3 Years</option>
                      <option value="5">5 Years</option>
                    </select>
                  </div>
                  <div>
                    <label className={lCls}>Status</label>
                    <select value={formData.status} onChange={set('status')} className={sCls}>
                      <option value="available">Available</option><option value="sold">Sold</option><option value="reserved">Reserved</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={lCls}>Description</label>
                  <textarea value={formData.description} onChange={set('description')} rows={3} placeholder="Car description..." className={`${iCls} resize-none`} />
                </div>
                <div>
                  <label className={lCls}>Features (comma separated)</label>
                  <input type="text" value={formData.features} onChange={set('features')} placeholder="Sunroof, Leather Seats, Navigation" className={iCls} />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={closeModal}
                    className="flex-1 py-3 bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl text-slate-300 font-semibold text-sm hover:bg-[var(--bg-card)]/10 transition">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-[2] relative overflow-hidden py-3 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl text-[var(--text-primary)] font-bold text-sm shadow-[0_0_20px_rgba(59,130,246,0.3)] transition disabled:opacity-50">
                    {saving && uploadProgress > 0 && (
                      <div className="absolute top-0 left-0 h-full bg-white/20 transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                    )}
                    <span className="relative z-10">{saving ? `Saving... ${uploadProgress > 0 && uploadProgress < 100 ? uploadProgress + '%' : ''}` : editingCar ? 'Update Car' : 'Add Car'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageCars;
