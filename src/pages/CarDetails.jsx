import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { carsAPI, reviewsAPI, appointmentsAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import {
  Heart, ShoppingCart, ArrowLeft, Check, Calendar,
  Fuel, Gauge, Settings, Car as CarIcon, Tag, Star,
  ShieldCheck, Download, FileText, MessageCircle, CalendarPlus, X
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import ReviewSection from '../components/user/ReviewSection';
import PriceAlertButton from '../components/user/PriceAlertButton';

const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [added, setAdded] = useState(false);
  const [showTestDriveModal, setShowTestDriveModal] = useState(false);
  const [testDriveForm, setTestDriveForm] = useState({ guestName: '', guestPhone: '', scheduledDate: '', scheduledTime: '' });
  const [submittingTestDrive, setSubmittingTestDrive] = useState(false);

  useEffect(() => {
    carsAPI.getById(id)
      .then(res => setCar(res.data))
      .catch(() => setCar(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
    </div>
  );

  if (!car) return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]">
      <div className="text-center">
        <CarIcon className="w-16 h-16 text-[var(--text-secondary)] mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-4">Car not found</h2>
        <button onClick={() => navigate('/cars')} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          Back to Cars
        </button>
      </div>
    </div>
  );

  const images = car.images?.length > 0 ? car.images : [];
  const favKey = car._id;
  const whatsappMsg = car ? encodeURIComponent(`Hi Chishtian Car Center, I am interested in the ${car.title} listed for PKR ${car.price?.toLocaleString()}. Is it still available?`) : '';

  // ── Clean features — handle JSON strings, escaped quotes, comma-separated strings ──
  const cleanFeatures = (() => {
    const raw = car.features;
    if (!raw || raw.length === 0) return [];

    // Flatten all entries — each entry might be a JSON array string, comma-separated string, or plain string
    const all = [];
    raw.forEach(item => {
      if (typeof item !== 'string') { all.push(String(item)); return; }
      // Try to parse as JSON array
      try {
        const parsed = JSON.parse(item);
        if (Array.isArray(parsed)) {
          parsed.forEach(f => all.push(String(f).trim()));
          return;
        }
      } catch {}
      // Remove escaped quotes and backslashes, then split by comma
      const cleaned = item
        .replace(/\\+"/g, '')   // remove \" and \\\"
        .replace(/\\+'/g, '')   // remove \'
        .replace(/^["'\[]+|["'\]]+$/g, '') // strip leading/trailing quotes and brackets
        .trim();
      if (cleaned.includes(',')) {
        cleaned.split(',').forEach(f => { const t = f.trim(); if (t) all.push(t); });
      } else if (cleaned) {
        all.push(cleaned);
      }
    });

    // Final clean pass — remove any remaining quotes/brackets and deduplicate
    return [...new Set(
      all
        .map(f => f.replace(/^["'\[\\]+|["'\]\\]+$/g, '').trim())
        .filter(f => f.length > 0 && f !== ',' && !f.startsWith('[') && !f.startsWith('"'))
    )];
  })();

  const handleAddToCart = () => {
    if (car.stockQuantity && car.stockQuantity < 1) {
      toast.error('Out of stock!');
      return;
    }
    addToCart({ ...car, id: car._id, name: car.title, image: images[0] });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const submitTestDrive = async (e) => {
    e.preventDefault();
    setSubmittingTestDrive(true);
    try {
      await appointmentsAPI.create({
        ...testDriveForm,
        appointmentType: 'test_drive',
        car: car._id,
      });
      toast.success('Test drive scheduled successfully!');
      setShowTestDriveModal(false);
      setTestDriveForm({ guestName: '', guestPhone: '', scheduledDate: '', scheduledTime: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule test drive');
    } finally {
      setSubmittingTestDrive(false);
    }
  };

  const specs = [
    { icon: Calendar,  label: 'Year',         value: car.year || '—' },
    { icon: Gauge,     label: 'Mileage',       value: car.mileage ? `${car.mileage.toLocaleString()} km` : '0 km' },
    { icon: Fuel,      label: 'Fuel Type',     value: car.fuelType || '—' },
    { icon: Settings,  label: 'Transmission',  value: car.transmission || '—' },
    { icon: CarIcon,   label: 'Engine',        value: car.engineType || '—' },
    { icon: Tag,       label: 'Color',         value: car.color || '—' },
  ];

  const iCls = "w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition";

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate('/cars')}
          className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-8 transition font-medium">
          <ArrowLeft className="w-5 h-5" />
          Back to Cars
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* ── Images ── */}
          <div>
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl overflow-hidden mb-4 shadow-lg">
              {images.length > 0 ? (
                <img src={images[selectedImage]} alt={car.title} className="w-full h-96 object-cover" />
              ) : (
                <div className="w-full h-96 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <CarIcon className="w-24 h-24 text-white/50" />
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImage(i)}
                    className={`rounded-xl overflow-hidden border-2 transition ${selectedImage === i ? 'border-blue-500' : 'border-[var(--border-color)] hover:border-blue-500/50'}`}>
                    <img src={img} alt={`${car.title} ${i + 1}`} className="w-full h-20 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Details ── */}
          <div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl shadow-lg p-8">

              {/* Title + Status */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-[var(--text-primary)]">{car.title}</h1>
                  <p className="text-[var(--text-secondary)] mt-1">{car.brand} {car.model}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${
                  car.status === 'available' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                  car.status === 'sold'      ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                  'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                }`}>{car.status}</span>
              </div>

              {/* Inspection Report */}
              {car.inspectionReport?.url && (
                <div className="mb-5 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 bg-emerald-500/20 rounded-lg flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" /> Inspection Verified
                      </p>
                      <p className="text-xs text-emerald-500/80 mt-0.5">
                        This car has a certified inspection report.
                        {car.inspectionReport.uploadedAt && (
                          <> Uploaded {new Date(car.inspectionReport.uploadedAt).toLocaleDateString()}.</>
                        )}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0 flex-col sm:flex-row">
                      <a href={car.inspectionReport.url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 px-3 py-2 bg-[var(--bg-primary)] text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/10 rounded-lg text-xs font-bold transition">
                        <FileText className="w-3.5 h-3.5" /> View
                      </a>
                      <a href={car.inspectionReport.url} target="_blank" rel="noopener noreferrer" download
                        className="flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition">
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-emerald-500/20 grid grid-cols-3 gap-2">
                    {['Engine', 'Suspension', 'Body', 'Interior', 'AC'].map((point) => (
                      <div key={point} className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                        <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />
                        {point}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Price */}
              <p className="text-4xl font-black text-blue-400 mb-5">
                PKR {car.price?.toLocaleString()}
              </p>

              {/* Price Alert */}
              <div className="mb-5">
                <PriceAlertButton carId={car._id} carTitle={car.title} />
              </div>

              {/* Description */}
              {car.description && (
                <p className="text-[var(--text-secondary)] mb-6 leading-relaxed text-sm">{car.description}</p>
              )}

              {/* Specs */}
              <div className="flex overflow-x-auto gap-3 mb-6 pb-2 snap-x scrollbar-hide">
                {specs.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex-shrink-0 flex items-center gap-3 p-3 bg-[var(--bg-primary)] rounded-xl min-w-[140px] snap-start border border-[var(--border-color)]">
                    <Icon className="w-5 h-5 text-blue-400 shrink-0" />
                    <div>
                      <p className="text-xs text-[var(--text-secondary)]">{label}</p>
                      <p className="font-semibold text-[var(--text-primary)] text-sm">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Features */}
              {cleanFeatures.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-bold text-[var(--text-primary)] mb-3">Features</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {cleanFeatures.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                        <Check className="w-4 h-4 text-green-400 shrink-0" />
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Additional Info */}
              {(car.chassisNumber || car.engineNumber) && (
                <div className="mb-6 p-4 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">
                  <h3 className="font-bold text-[var(--text-primary)] mb-3 text-sm uppercase tracking-wider">Vehicle Info</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {car.chassisNumber && (
                      <div>
                        <p className="text-xs text-[var(--text-secondary)]">Chassis / VIN</p>
                        <p className="text-sm font-mono text-[var(--text-primary)]">{car.chassisNumber}</p>
                      </div>
                    )}
                    {car.engineNumber && (
                      <div>
                        <p className="text-xs text-[var(--text-secondary)]">Engine No.</p>
                        <p className="text-sm font-mono text-[var(--text-primary)]">{car.engineNumber}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={handleAddToCart} disabled={car.status !== 'available'}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-white transition ${
                    car.status !== 'available' ? 'bg-slate-600 cursor-not-allowed opacity-60' :
                    added ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-500'
                  }`}>
                  {added ? <><Check className="w-5 h-5" /> Added!</> : <><ShoppingCart className="w-5 h-5" /> Add to Cart</>}
                </button>
                <button onClick={() => setShowTestDriveModal(true)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition">
                  <CalendarPlus className="w-5 h-5" /> Test Drive
                </button>
                <a href={`https://wa.me/923045569858?text=${whatsappMsg}`} target="_blank" rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white transition flex items-center justify-center" title="WhatsApp Inquiry">
                  <MessageCircle className="w-5 h-5" />
                </a>
                <button onClick={() => toggleFavorite({ ...car, id: favKey, name: car.title, image: images[0] })}
                  className={`px-5 py-3 rounded-xl transition flex items-center justify-center border ${
                    isFavorite(favKey)
                      ? 'bg-red-500/20 border-red-500/40 text-red-400'
                      : 'bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-red-500/40 hover:text-red-400'
                  }`}>
                  <Heart className={`w-5 h-5 ${isFavorite(favKey) ? 'fill-current' : ''}`} />
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Reviews */}
        <ReviewSection carId={car._id} />

        {/* Test Drive Modal */}
        {showTestDriveModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
              <button onClick={() => setShowTestDriveModal(false)}
                className="absolute top-4 right-4 text-[var(--text-secondary)] hover:text-red-400 transition">
                <X className="w-6 h-6" />
              </button>
              <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-1">Schedule Test Drive</h3>
              <p className="text-[var(--text-secondary)] mb-6 text-sm">Book a test drive for {car.title}</p>

              <form onSubmit={submitTestDrive} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1 uppercase tracking-wide">Full Name</label>
                  <input type="text" required value={testDriveForm.guestName}
                    onChange={(e) => setTestDriveForm({...testDriveForm, guestName: e.target.value})}
                    className={iCls} placeholder="John Doe" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1 uppercase tracking-wide">Phone Number</label>
                  <input type="tel" required value={testDriveForm.guestPhone}
                    onChange={(e) => setTestDriveForm({...testDriveForm, guestPhone: e.target.value})}
                    className={iCls} placeholder="+92 300 1234567" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1 uppercase tracking-wide">Date</label>
                    <input type="date" required min={new Date().toISOString().split('T')[0]}
                      value={testDriveForm.scheduledDate}
                      onChange={(e) => setTestDriveForm({...testDriveForm, scheduledDate: e.target.value})}
                      className={iCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1 uppercase tracking-wide">Time</label>
                    <input type="time" required value={testDriveForm.scheduledTime}
                      onChange={(e) => setTestDriveForm({...testDriveForm, scheduledTime: e.target.value})}
                      className={iCls} />
                  </div>
                </div>
                <button type="submit" disabled={submittingTestDrive}
                  className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-3 rounded-xl font-bold transition shadow-lg shadow-indigo-500/25">
                  {submittingTestDrive ? 'Scheduling...' : 'Confirm Booking'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CarDetails;
