import { useState, useEffect } from 'react';
import { warrantiesAPI } from '../../services/api';
import { Shield, Car, Calendar, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const MyWarranties = () => {
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWarranties = async () => {
    try {
      const res = await warrantiesAPI.getMy();
      if (res.data.success) {
        setWarranties(res.data.warranties || []);
      } else {
        setWarranties(res.data || []);
      }
    } catch (error) {
      toast.error('Failed to load warranties');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarranties();
  }, []);

  const getDaysRemaining = (endDate) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getWarrantyStatusInfo = (endDate, status) => {
    if (status === 'void') return { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'Void', icon: AlertTriangle };
    if (status === 'claimed') return { color: 'bg-orange-500/20 text-orange-400 border-orange-500/30', label: 'Claimed', icon: CheckCircle };
    
    const days = getDaysRemaining(endDate);
    if (days < 0 || status === 'expired') return { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', label: 'Expired', icon: Clock };
    if (days < 30) return { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', label: `Expiring Soon (${days} days)`, icon: AlertTriangle };
    return { color: 'bg-green-500/20 text-green-400 border-green-500/30', label: `Active (${days} days left)`, icon: Shield };
  };

  if (loading) {
    return <div className="p-8 text-center text-[var(--text-secondary)]">Loading your warranties...</div>;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">My Warranties</h1>
        <p className="text-[var(--text-secondary)]">Manage protection plans for your vehicles</p>
      </div>

      {/* Explanation Card */}
      <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-500/30 rounded-xl p-6 mb-8 flex items-start gap-4">
        <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center shrink-0">
          <Shield className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-blue-100 mb-2">Your Warranty Protection</h2>
          <p className="text-blue-200/70 text-sm leading-relaxed">
            When you buy an eligible car from us, it comes with warranty coverage. 
            If any covered part breaks or malfunctions during the warranty period, 
            contact our support team to make a claim and get it fixed at no extra cost.
          </p>
        </div>
      </div>

      {warranties.length === 0 ? (
        <div className="text-center py-16 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)]">
          <Shield className="w-16 h-16 text-[var(--text-secondary)] mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No warranties yet</h3>
          <p className="text-[var(--text-secondary)] mb-6 max-w-md mx-auto">
            Warranties are automatically added here when you purchase a vehicle that includes coverage.
          </p>
          <Link to="/cars" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition inline-flex items-center gap-2">
            <Car className="w-4 h-4" /> Browse Cars
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {warranties.map((warranty) => {
            const statusInfo = getWarrantyStatusInfo(warranty.endDate, warranty.status);
            const StatusIcon = statusInfo.icon;
            
            return (
              <div key={warranty._id} className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 hover:border-blue-500/30 transition shadow-lg relative overflow-hidden">
                
                {/* Decorative background shield */}
                <Shield className="absolute -right-8 -bottom-8 w-48 h-48 text-white/5 pointer-events-none" />

                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
                    <div className="flex items-center gap-4">
                      {warranty.car?.images?.[0] ? (
                        <img src={warranty.car.images[0]} alt="Car" className="w-16 h-16 rounded-lg object-cover bg-gray-800" />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-gray-800 flex items-center justify-center">
                          <Car className="w-8 h-8 text-[var(--text-secondary)] opacity-50" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-xl font-bold text-[var(--text-primary)]">
                          {warranty.car?.title || 'Unknown Vehicle'}
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)] uppercase tracking-wider font-semibold mt-1">
                          {warranty.warrantyType} Warranty
                        </p>
                      </div>
                    </div>
                    
                    <div className={`px-4 py-2 rounded-lg border flex items-center gap-2 font-medium ${statusInfo.color}`}>
                      <StatusIcon className="w-4 h-4" />
                      {statusInfo.label}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 p-4 bg-[var(--bg-primary)]/50 rounded-lg border border-[var(--border-color)]">
                    <div>
                      <p className="text-xs text-[var(--text-secondary)] uppercase font-semibold mb-1">Start Date</p>
                      <p className="text-sm font-medium text-[var(--text-primary)] flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-400" />
                        {new Date(warranty.startDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-secondary)] uppercase font-semibold mb-1">End Date</p>
                      <p className="text-sm font-medium text-[var(--text-primary)] flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-orange-400" />
                        {new Date(warranty.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-secondary)] uppercase font-semibold mb-1">Coverage</p>
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate" title={warranty.coverageDetails}>
                        {warranty.coverageDetails || 'Standard parts and labor'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Link to="/contact" className="bg-[var(--bg-primary)] hover:bg-gray-800 border border-[var(--border-color)] px-4 py-2 rounded-lg text-sm font-medium text-[var(--text-primary)] transition">
                      Claim History
                    </Link>
                    {(warranty.status === 'active' && getDaysRemaining(warranty.endDate) >= 0) && (
                      <Link to="/contact" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition ml-auto">
                        Make a Claim
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyWarranties;
