import { useState, useEffect, useCallback, useRef } from 'react';
import { Mail, ArrowLeft, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import OTPInput from './OTPInput';
import '../../styles/otp.css';

export const maskEmail = (email) => {
  if (!email) return '';
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  const visible = local.length <= 3 ? local[0] : local.slice(0, 3);
  return `${visible}****@${domain}`;
};

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const OTPScreen = ({
  email,
  onBack,
  onSuccess,
  requireAdmin = false,
  otpType = 'login', // 'login' or 'register'
}) => {
  const { verifyOTP, resendOTP, verifyEmail, resendVerification, logout } = useAuth();
  const verifyingRef = useRef(false);
  const [otp, setOtp] = useState('');
  const [timeLeft, setTimeLeft] = useState(300);
  const [resendCooldown, setResendCooldown] = useState(60);
  const [otpExpired, setOtpExpired] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shakeError, setShakeError] = useState(false);

  useEffect(() => {
    if (otpExpired) return undefined;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setOtpExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [otpExpired]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleVerify = useCallback(async (code) => {
    const otpCode = code || otp;
    if (otpCode.length !== 6 || loading || otpExpired || verifyingRef.current) return;

    verifyingRef.current = true;
    setError('');
    setLoading(true);
    setShakeError(false);

    let result;
    if (otpType === 'register') {
      result = await verifyEmail(email, otpCode);
    } else {
      result = await verifyOTP(email, otpCode);
    }

    if (result.success) {
      if (otpType === 'login' && requireAdmin && result.user && result.user.role !== 'admin') {
        await logout();
        setError('Access denied. Admin credentials required.');
        setShakeError(true);
        setLoading(false);
        verifyingRef.current = false;
        return;
      }
      setSuccess(true);
      setTimeout(() => onSuccess(result.user || result), 800);
    } else {
      setError(result.error || 'Invalid OTP');
      setShakeError(true);
      setOtp('');
      setTimeout(() => setShakeError(false), 500);
    }
    setLoading(false);
    verifyingRef.current = false;
  }, [otp, loading, otpExpired, verifyOTP, verifyEmail, resendOTP, resendVerification, logout, email, requireAdmin, onSuccess, otpType]);

  const handleResend = async () => {
    if (resendCooldown > 0 || resending) return;
    setResending(true);
    setError('');

    let result;
    if (otpType === 'register') {
      result = await resendVerification(email);
    } else {
      result = await resendOTP(email);
    }
    
    if (result.success) {
      setOtp('');
      setOtpExpired(false);
      setTimeLeft(600); // 10 minutes for registration, but let's keep it simple or use a default
      setResendCooldown(60);
    } else {
      setError(result.error || 'Failed to resend OTP');
    }
    setResending(false);
  };

  if (otpExpired) {
    return (
      <div className="otp-screen">
        <div className="otp-screen-icon otp-screen-icon--warning">
          <AlertCircle size={32} />
        </div>
        <h2 className="otp-screen-title">OTP Expired</h2>
        <p className="otp-screen-desc">
          Your verification code has expired. Please sign in again to receive a new OTP.
        </p>
        <button type="button" className="auth-submit-btn" onClick={onBack}>
          Login Again
        </button>
      </div>
    );
  }

  return (
    <div className="otp-screen">
      <div className="otp-screen-icon">
        <Mail size={28} />
      </div>
      <h2 className="otp-screen-title">Check Your Email</h2>
      <p className="otp-screen-desc">
        We sent a 6-digit OTP to<br />
        <strong>{maskEmail(email)}</strong>
      </p>

      {error && (
        <div className="auth-error-box otp-error-box">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <OTPInput
        value={otp}
        onChange={setOtp}
        disabled={loading || success}
        hasError={shakeError}
        onComplete={handleVerify}
      />

      <p className={`otp-timer ${timeLeft <= 60 ? 'otp-timer--urgent' : ''}`}>
        Expires in: <strong>{formatTime(timeLeft)}</strong>
      </p>

      <button
        type="button"
        className={`auth-submit-btn ${success ? 'success' : ''}`}
        disabled={otp.length !== 6 || loading || success}
        onClick={() => handleVerify()}
      >
        {loading && <><Loader2 size={18} className="spin" /> Verifying...</>}
        {success && <><CheckCircle size={18} /> Verified!</>}
        {!loading && !success && 'Verify OTP'}
      </button>

      <p className="otp-resend-row">
        Didn&apos;t receive it?{' '}
        {resendCooldown > 0 ? (
          <span className="otp-resend-disabled">Resend in {resendCooldown}s</span>
        ) : (
          <button
            type="button"
            className="otp-resend-btn"
            onClick={handleResend}
            disabled={resending}
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
        )}
      </p>

      <button type="button" className="otp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} /> {otpType === 'register' ? 'Back to Register' : 'Back to Login'}
      </button>
    </div>
  );
};

export default OTPScreen;
