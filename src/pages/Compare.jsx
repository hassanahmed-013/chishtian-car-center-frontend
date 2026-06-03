import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, X, Plus, ArrowRight, Car as CarIcon,
  ShieldCheck, BarChart2, Minus, Share2, FileDown
} from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCompare } from '../context/CompareContext';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import WinnerCard from '../components/user/WinnerCard';
import ScoreBar from '../components/user/ScoreBar';
import axios from 'axios';

// ── Spec rows definition ──────────────────────────────────────────────────────
const SPEC_ROWS = [
  { key: 'price',        label: 'Price (PKR)',       format: (v) => v ? `PKR ${Number(v).toLocaleString()}` : '—', type: 'number', better: 'lower' },
  { key: 'year',         label: 'Year',              format: (v) => v || '—',                                       type: 'number', better: 'higher' },
  { key: 'mileage',      label: 'Mileage (km)',      format: (v) => v ? `${Number(v).toLocaleString()} km` : '0 km', type: 'number', better: 'lower' },
  { key: 'featuresCount',label: 'Feature Count',     format: (v, car) => (car?.features?.length || 0).toString(), type: 'number', better: 'higher' },
  { key: 'fuelType',     label: 'Fuel Type',         format: (v) => v || '—',                                       type: 'text' },
  { key: 'transmission', label: 'Transmission',      format: (v) => v || '—',                                       type: 'text' },
  { key: 'engineType',   label: 'Engine',            format: (v) => v || '—',                                       type: 'text' },
  { key: 'color',        label: 'Color',             format: (v) => v || '—',                                       type: 'text' },
  { key: 'chassisNumber',label: 'Chassis / VIN',     format: (v) => v || '—',                                       type: 'text' },
  { key: 'status',       label: 'Availability',      format: (v) => v || '—',                                       type: 'text' },
];

// ── Feature rows — boolean presence check ─────────────────────────────────────
const FEATURE_KEYWORDS = [
  'Sunroof', 'Leather Seats', 'Navigation', 'Backup Camera',
  'Cruise Control', 'Bluetooth', 'Apple CarPlay', 'Android Auto',
  'Heated Seats', 'Parking Sensors', 'LED Lights', 'Keyless Entry',
  'Push Start', 'AWD', '4WD', 'Turbo',
];

const hasFeature = (car, keyword) =>
  (car.features || []).some(f => f.toLowerCase().includes(keyword.toLowerCase())) ||
  (car.description || '').toLowerCase().includes(keyword.toLowerCase());

// ── Highlight best value ──────────────────────────────────────────────────────
const getBestIdx = (cars, key, better) => {
  if (!better) return null;
  const vals = cars.map(c => {
    if (key === 'featuresCount') return c.features?.length || 0;
    return Number(c[key]);
  }).filter(v => !isNaN(v) && v >= 0);
  
  if (vals.length < 2) return null;
  const best = better === 'lower' ? Math.min(...vals) : Math.max(...vals);
  
  const idx = cars.findIndex(c => {
    const val = key === 'featuresCount' ? (c.features?.length || 0) : Number(c[key]);
    return val === best;
  });
  return idx;
};

// ── Car selector card ─────────────────────────────────────────────────────────
const SelectorCard = ({ car, onAdd, onRemove, isSelected, disabled }) => {
  const image = car.images?.[0] || car.image;
  const name = car.title || car.name;
  return (
    <motion.div layout whileHover={{ y: -2 }}
      className={`relative bg-[var(--bg-card)] rounded-2xl shadow-md overflow-hidden border-2 transition-all cursor-pointer ${
        isSelected ? 'border-blue-500 shadow-blue-100' : disabled ? 'border-[var(--border-color)] opacity-50' : 'border-[var(--border-color)] hover:border-blue-300'
      }`}
      onClick={() => isSelected ? onRemove(car._id || car.id) : !disabled && onAdd(car)}>
      <div className="h-36 bg-gradient-to-br from-blue-50 to-gray-100 relative overflow-hidden">
        {image
          ? <img src={image} alt={name} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center"><CarIcon className="w-10 h-10 text-gray-300" /></div>
        }
        {car.inspectionReport?.url && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-emerald-600 text-[var(--text-primary)] px-2 py-0.5 rounded-full text-[10px] font-bold">
            <ShieldCheck className="w-2.5 h-2.5" /> Verified
          </span>
        )}
        <div className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center shadow transition ${
          isSelected ? 'bg-blue-600' : 'bg-[var(--bg-card)] border-2 border-gray-300'
        }`}>
          {isSelected && <Check className="w-3.5 h-3.5 text-[var(--text-primary)]" />}
        </div>
      </div>
      <div className="p-3">
        <p className="text-sm font-bold text-gray-900 truncate">{name}</p>
        <p className="text-xs text-[var(--text-secondary)]">{car.brand} {car.model} {car.year && `· ${car.year}`}</p>
        <p className="text-sm font-bold text-blue-600 mt-1">PKR {Number(car.price || 0).toLocaleString()}</p>
      </div>
    </motion.div>
  );
};

// Calculate scores for all cars
const calculateScores = (cars) => {
  if (cars.length < 2) return { scores: {}, winner: null, reasons: [] };

  const scores = {};
  const winReasons = {};
  cars.forEach(c => {
    scores[c._id || c.id] = 0;
    winReasons[c._id || c.id] = [];
  });

  // Lowest Price (+30)
  const validPrices = cars.map(c => Number(c.price)).filter(v => !isNaN(v) && v > 0);
  if (validPrices.length > 0) {
    const minPrice = Math.min(...validPrices);
    cars.forEach(c => {
      if (Number(c.price) === minPrice) {
        scores[c._id || c.id] += 30;
        winReasons[c._id || c.id].push('Best Price 💰');
      }
    });
  }

  // Lowest Mileage (+25)
  const validMileages = cars.map(c => Number(c.mileage)).filter(v => !isNaN(v) && v >= 0);
  if (validMileages.length > 0) {
    const minMileage = Math.min(...validMileages);
    cars.forEach(c => {
      if (Number(c.mileage) === minMileage) {
        scores[c._id || c.id] += 25;
        winReasons[c._id || c.id].push('Lowest Mileage 🏁');
      }
    });
  }

  // Newest Year (+20)
  const validYears = cars.map(c => Number(c.year)).filter(v => !isNaN(v) && v > 0);
  if (validYears.length > 0) {
    const maxYear = Math.max(...validYears);
    cars.forEach(c => {
      if (Number(c.year) === maxYear) {
        scores[c._id || c.id] += 20;
        winReasons[c._id || c.id].push('Newest Model 📅');
      }
    });
  }

  // Most Features (+15)
  const featureCounts = cars.map(c => c.features?.length || 0);
  if (featureCounts.length > 0) {
    const maxFeatures = Math.max(...featureCounts);
    cars.forEach(c => {
      if ((c.features?.length || 0) === maxFeatures) {
        scores[c._id || c.id] += 15;
        winReasons[c._id || c.id].push('Most Features ⭐');
      }
    });
  }

  // Verified (+10)
  cars.forEach(c => {
    if (c.inspectionReport?.url) {
      scores[c._id || c.id] += 10;
    }
  });

  let winnerId = null;
  let maxScore = -1;
  Object.entries(scores).forEach(([id, s]) => {
    if (s > maxScore) {
      maxScore = s;
      winnerId = id;
    }
  });

  return { 
    scores, 
    winner: cars.find(c => String(c._id || c.id) === String(winnerId)), 
    reasons: winReasons[winnerId] || [] 
  };
};

// ── Main page ─────────────────────────────────────────────────────────────────
const Compare = () => {
  const { favorites } = useFavorites();
  const { compareList, addToCompare, removeFromCompare, clearCompare, MAX } = useCompare();
  const [showFeatures, setShowFeatures] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const cars = compareList; // up to 3 selected cars
  const hasComparison = cars.length >= 2;
  
  const { scores, winner, reasons } = calculateScores(cars);

  // Sync with URL params if ?cars=id1,id2 is present
  useEffect(() => {
    const carsParam = searchParams.get('cars');
    if (carsParam) {
      const ids = carsParam.split(',');
      // Try to add these cars if they are in favorites
      ids.forEach(id => {
        const found = favorites.find(f => String(f._id || f.id) === id);
        if (found && !cars.find(c => String(c._id || c.id) === id)) {
          addToCompare(found);
        }
      });
      // Remove query param to avoid loop
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, favorites, cars, addToCompare, setSearchParams]);

  // Collect all unique features across selected cars
  const allFeatures = [...new Set(
    cars.flatMap(c => c.features || [])
      .concat(FEATURE_KEYWORDS.filter(kw => cars.some(c => hasFeature(c, kw))))
  )].slice(0, 20);

  const handleShare = () => {
    if (cars.length === 0) return;
    const ids = cars.map(c => c._id || c.id).join(',');
    const url = `${window.location.origin}/compare?cars=${ids}`;
    navigator.clipboard.writeText(url);
    toast.success('Comparison link copied!');
  };

  const handleExportPDF = () => {
    if (cars.length === 0) return;
    try {
      const doc = new jsPDF();

      doc.setFontSize(18);
      doc.text('Chishtian Car Center - Car Comparison', 14, 22);
      doc.setFontSize(11);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

      const tableColumn = ['Specification', ...cars.map(c => c.title || c.name)];
      const tableRows = SPEC_ROWS.map(row => [
        row.label,
        ...cars.map(car => row.format(car[row.key], car))
      ]);

      // Features section rows
      if (allFeatures.length > 0) {
        tableRows.push(['— Features —', ...cars.map(() => '')]);
        allFeatures.forEach(feature => {
          tableRows.push([
            feature,
            ...cars.map(car => hasFeature(car, feature) ? 'Yes' : 'No')
          ]);
        });
      }

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 40,
        theme: 'grid',
        headStyles: { fillColor: [37, 99, 235] },
        styles: { fontSize: 9 },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 45 } },
        didParseCell: (data) => {
          // Highlight Yes/No cells in the features section
          if (data.section === 'body' && data.column.index > 0) {
            if (data.cell.raw === 'Yes') {
              data.cell.styles.textColor = [22, 163, 74];   // green
              data.cell.styles.fontStyle = 'bold';
            } else if (data.cell.raw === 'No') {
              data.cell.styles.textColor = [156, 163, 175]; // gray
            }
          }
        },
      });

      doc.save('car-comparison.pdf');
      toast.success('PDF exported successfully!');
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error('Failed to export PDF. Please try again.');
    }
  };

  const handleAddToCart = async (carId) => {
    try {
      await axios.post('/api/cart', { carId }, { withCredentials: true });
      toast.success('Added to cart!');
    } catch (err) {
      toast.error('Failed to add to cart or already in cart.');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <BarChart2 className="w-8 h-8 text-blue-600" />
              Car Comparison
            </h1>
            <p className="text-[var(--text-secondary)] mt-1">
              Select up to {MAX} cars from your favorites to compare side-by-side
            </p>
          </div>
          <div className="flex items-center gap-3">
            {cars.length > 0 && (
              <>
                <button onClick={handleShare}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-sm font-semibold transition">
                  <Share2 className="w-4 h-4" /> Share
                </button>
                <button onClick={handleExportPDF}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition">
                  <FileDown className="w-4 h-4" /> Export PDF
                </button>
                <button onClick={clearCompare}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 rounded-xl text-sm font-semibold transition">
                  <X className="w-4 h-4" /> Clear All
                </button>
              </>
            )}
          </div>
        </div>

        {/* Favorites selector */}
        {favorites.length === 0 ? (
          <div className="text-center py-20 bg-[var(--bg-card)] rounded-2xl shadow-sm border border-gray-100">
            <CarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-700 mb-2">No favorites yet</h2>
            <p className="text-[var(--text-secondary)] mb-6">Add cars to your favorites first, then compare them here.</p>
            <Link to="/cars" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-[var(--text-primary)] rounded-xl font-semibold hover:bg-blue-700 transition">
              Browse Cars <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Selection grid */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                  Your Favorites — Select up to {MAX}
                </h2>
                <span className="text-sm text-gray-400">{cars.length}/{MAX} selected</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {favorites.map(car => {
                  const id = String(car._id || car.id);
                  const isSelected = cars.some(c => String(c._id || c.id) === id);
                  const disabled = !isSelected && cars.length >= MAX;
                  return (
                    <SelectorCard key={id} car={car}
                      isSelected={isSelected}
                      disabled={disabled}
                      onAdd={addToCompare}
                      onRemove={removeFromCompare}
                    />
                  );
                })}
              </div>
            </div>

            {/* Comparison table */}
            <AnimatePresence>
              {hasComparison ? (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  
                  {/* Winner Recommendation Card */}
                  <WinnerCard winner={winner} reasons={reasons} />

                  {/* Car header row */}
                  <div className="bg-[var(--bg-card)] rounded-2xl shadow-sm border border-[var(--border-color)] overflow-hidden mb-4">
                    <div className="grid border-b border-[var(--border-color)]" style={{ gridTemplateColumns: `200px repeat(${cars.length}, 1fr)` }}>
                      <div className="p-5 bg-[var(--bg-primary)] flex items-center">
                        <span className="text-xs font-bold text-[#8b949e] uppercase tracking-wider">Specification</span>
                      </div>
                      {cars.map(car => {
                        const image = car.images?.[0] || car.image;
                        const name = car.title || car.name;
                        const score = scores[car._id || car.id] || 0;
                        return (
                          <div key={String(car._id || car.id)} className="p-4 border-l border-[var(--border-color)] relative">
                            <button
                              onClick={() => removeFromCompare(car._id || car.id)}
                              className="absolute top-3 right-3 w-6 h-6 bg-gray-800 hover:bg-red-500 hover:text-white text-gray-300 rounded-full flex items-center justify-center transition"
                              title="Remove from comparison">
                              <X className="w-3.5 h-3.5" />
                            </button>
                            <div className="h-28 rounded-xl overflow-hidden bg-[var(--bg-primary)] mb-3">
                              {image
                                ? <img src={image} alt={name} className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center"><CarIcon className="w-10 h-10 text-gray-300" /></div>
                              }
                            </div>
                            <p className="font-bold text-[#e2e8f0] text-sm truncate pr-6">{name}</p>
                            <p className="text-xs text-[#8b949e]">{car.brand} {car.model}</p>
                            
                            {/* Score Bar */}
                            <ScoreBar score={score} />

                            {car.inspectionReport?.url && (
                              <a href={car.inspectionReport.url} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold text-emerald-500 hover:text-emerald-400 transition">
                                <ShieldCheck className="w-3 h-3" /> Verified
                              </a>
                            )}
                          </div>
                        );
                      })}
                      {/* Empty slot placeholders */}
                      {Array.from({ length: MAX - cars.length }).map((_, i) => (
                        <div key={`empty-${i}`} className="p-4 border-l border-[var(--border-color)] flex flex-col items-center justify-center min-h-[160px]">
                          <Link to="/favorites"
                            className="flex flex-col items-center gap-2 text-gray-500 hover:text-blue-400 transition group">
                            <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-600 group-hover:border-blue-400 flex items-center justify-center transition">
                              <Plus className="w-5 h-5" />
                            </div>
                            <span className="text-xs font-medium">Add car</span>
                          </Link>
                        </div>
                      ))}
                    </div>

                    {/* Spec rows */}
                    {SPEC_ROWS.map((row, rowIdx) => {
                      const bestIdx = row.better ? getBestIdx(cars, row.key, row.better) : null;
                      return (
                        <div key={row.key}
                          className={`grid border-b border-[var(--border-color)] last:border-0 ${rowIdx % 2 === 0 ? 'bg-[var(--bg-card)]' : 'bg-[var(--bg-primary)]/50'}`}
                          style={{ gridTemplateColumns: `200px repeat(${cars.length}, 1fr)` }}>
                          {/* Label */}
                          <div className="px-5 py-3.5 flex items-center bg-[var(--bg-primary)]/80">
                            <span className="text-sm font-semibold text-[#8b949e]">{row.label}</span>
                          </div>
                          {/* Values */}
                          {cars.map((car, carIdx) => {
                            const val = car[row.key];
                            const isBest = bestIdx === carIdx;
                            return (
                              <div key={String(car._id || car.id)}
                                className={`px-4 py-3.5 border-l border-[var(--border-color)] flex items-center`}
                                style={isBest ? { backgroundColor: 'rgba(34,197,94,0.08)' } : {}}>
                                <span className={`text-sm font-medium ${isBest ? 'text-[#e2e8f0] font-bold' : 'text-[#e2e8f0]'}`}>
                                  {row.format(val, car)}
                                </span>
                                {isBest && (
                                  <span className="ml-2 text-[10px] font-extrabold text-white bg-green-500 px-2 py-0.5 rounded-full">
                                    Best
                                  </span>
                                )}
                              </div>
                            );
                          })}
                          {/* Empty slots */}
                          {Array.from({ length: MAX - cars.length }).map((_, i) => (
                            <div key={`empty-val-${i}`} className="px-4 py-3.5 border-l border-[var(--border-color)]">
                              <span className="text-gray-600 text-sm">—</span>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>

                  {/* Features comparison */}
                  {allFeatures.length > 0 && (
                    <div className="bg-[var(--bg-card)] rounded-2xl shadow-sm border border-[var(--border-color)] overflow-hidden">
                      <button
                        onClick={() => setShowFeatures(!showFeatures)}
                        className="w-full flex items-center justify-between transition"
                        style={{ backgroundColor: 'transparent', padding: '16px 20px' }}>
                        <span style={{ color: '#ffffff', fontSize: '14px', fontWeight: '700', letterSpacing: '2px' }}>
                          FEATURES COMPARISON
                        </span>
                        <span className={`text-gray-400 transition-transform ${showFeatures ? 'rotate-180' : ''}`}>▼</span>
                      </button>

                      <AnimatePresence>
                        {showFeatures && (
                          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                            className="overflow-hidden border-t border-[var(--border-color)]">
                            {/* Feature header */}
                            <div className="grid bg-[var(--bg-primary)] border-b border-[var(--border-color)]"
                              style={{ gridTemplateColumns: `200px repeat(${cars.length}, 1fr)` }}>
                              <div className="px-5 py-3">
                                <span className="text-xs font-bold text-[#8b949e] uppercase tracking-wider">Feature</span>
                              </div>
                              {cars.map(car => (
                                <div key={String(car._id || car.id)} className="px-4 py-3 border-l border-[var(--border-color)] text-center">
                                  <span className="text-xs font-bold text-[#8b949e] truncate block">{car.title || car.name}</span>
                                </div>
                              ))}
                              {Array.from({ length: MAX - cars.length }).map((_, i) => (
                                <div key={`fh-${i}`} className="border-l border-[var(--border-color)]" />
                              ))}
                            </div>

                            {/* Feature rows */}
                            {allFeatures.map((feature, fi) => {
                              const presence = cars.map(car => hasFeature(car, feature));
                              const allHave = presence.every(Boolean);
                              return (
                                <div key={feature}
                                  className={`grid border-b border-[var(--border-color)] last:border-0 ${fi % 2 === 0 ? 'bg-[var(--bg-card)]' : 'bg-[var(--bg-primary)]/40'}`}
                                  style={{ gridTemplateColumns: `200px repeat(${cars.length}, 1fr)` }}>
                                  <div className="px-5 py-3 flex items-center bg-[var(--bg-primary)]/60">
                                    <span className="text-sm text-[#e2e8f0]">{feature}</span>
                                  </div>
                                  {presence.map((has, carIdx) => (
                                    <div key={carIdx} className="px-4 py-3 border-l border-[var(--border-color)] flex items-center justify-center">
                                      {has ? (
                                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full ${
                                          allHave ? 'bg-blue-900/30 text-blue-400' : 'bg-emerald-900/30 text-emerald-400'
                                        }`}>
                                          <Check className="w-4 h-4" strokeWidth={2.5} />
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-800 text-gray-600">
                                          <Minus className="w-4 h-4" strokeWidth={2} />
                                        </span>
                                      )}
                                    </div>
                                  ))}
                                  {Array.from({ length: MAX - cars.length }).map((_, i) => (
                                    <div key={`fe-${i}`} className="border-l border-[var(--border-color)]" />
                                  ))}
                                </div>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Action row */}
                  <div className="mt-6 grid gap-4" style={{ gridTemplateColumns: `200px repeat(${cars.length}, 1fr)` }}>
                    <div />
                    {cars.map(car => (
                      <div key={String(car._id || car.id)} className="flex flex-col gap-2">
                        <Link to={`/cars/${car._id || car.id}`}
                          className="flex w-full items-center justify-center gap-2 py-2.5 bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 rounded-xl font-semibold text-sm transition">
                          View Details
                        </Link>
                        <button onClick={() => handleAddToCart(car._id || car.id)}
                          className="flex w-full items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition">
                          Add to Cart
                        </button>
                        <button onClick={() => toast.success('Test drive modal opened!')}
                          className="flex w-full items-center justify-center gap-2 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold text-sm transition">
                          Book Test Drive
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-center py-16 bg-[var(--bg-card)] rounded-2xl shadow-sm border border-gray-100">
                  <BarChart2 className="w-14 h-14 text-gray-200 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-gray-600 mb-2">Select at least 2 cars to compare</h3>
                  <p className="text-gray-400 text-sm">Click on cars from your favorites above to add them to the comparison.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
};

export default Compare;
