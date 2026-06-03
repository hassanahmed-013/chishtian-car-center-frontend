import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail, Lock, Eye, EyeOff, AlertCircle, Car, ArrowRight,
  CheckCircle, Loader2, XCircle, Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import '../styles/auth.css';
import '../styles/otp.css';

const TESTIMONIALS = [
  { text: "Found my dream car here. The process was smooth and the team was incredibly helpful!", initials: "AK", name: "Ali Khan", role: "Verified Customer" },
  { text: "Best dealership in Pakistan. Their transparent pricing and quality of cars is unmatched.", initials: "SZ", name: "Sarah Zaman", role: "Verified Buyer" },
  { text: "Highly recommend their services. Bought a Honda Civic and it runs like brand new!", initials: "FM", name: "Faisal Mahmood", role: "Loyal Customer" }
];

const FEATURES = [
  'Browse 500+ premium cars',
  'Track your orders in real-time',
  'Save your favorite vehicles'
];

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const particlesRef = useRef(null);

  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isErrorShake, setIsErrorShake] = useState(false);
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [animated, setAnimated] = useState(false);
  const [btnState, setBtnState] = useState('idle');
  const [emailState, setEmailState] = useState('idle');

  const isValidEmail = formData.email.trim() !== '' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);

  const validateEmail = (val) => {
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    setEmailState(val.length === 0 ? 'idle' : valid ? 'valid' : 'invalid');
  };

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 50);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const container = particlesRef.current;
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 15; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.cssText = `
        left: ${Math.random() * 100}%;
        width: ${Math.random() * 4 + 2}px;
        height: ${Math.random() * 4 + 2}px;
        animation-duration: ${Math.random() * 10 + 8}s;
        animation-delay: ${Math.random() * 8}s;
        opacity: ${Math.random() * 0.4 + 0.1};
      `;
      container.appendChild(particle);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % TESTIMONIALS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsErrorShake(false);
    setLoading(true);
    setBtnState('loading');

    await new Promise(resolve => setTimeout(resolve, 300));

    const result = await login(
      formData.email,
      formData.password,
      formData.rememberMe
    );

    if (result.adminOnly) {
      setError(result.error || 'Please use the Admin Portal to sign in.');
      setIsErrorShake(true);
      setBtnState('error');
      setTimeout(() => {
        setIsErrorShake(false);
        setBtnState('idle');
      }, 2000);
      setLoading(false);
      return;
    }

    if (result.requiresVerification) {
      setRequiresVerification(true);
      setBtnState('error');
      setError('Please verify your email first. Check your inbox for the verification link.');
      setIsErrorShake(true);
      setTimeout(() => {
        setIsErrorShake(false);
        setBtnState('idle');
      }, 2000);
      setLoading(false);
      return;
    }

    if (result.success && result.user) {
      setIsSuccess(true);
      setBtnState('success');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } else {
      setError(result.error || 'Invalid email or password. Please try again.');
      setIsErrorShake(true);
      setBtnState('error');
      setTimeout(() => {
        setIsErrorShake(false);
        setBtnState('idle');
      }, 2000);
    }
    setLoading(false);
  };

  const emailInputClass = [
    'input-field',
    emailState === 'valid' ? 'valid' : '',
    emailState === 'invalid' ? 'invalid' : '',
    error && formData.email ? 'invalid' : ''
  ].filter(Boolean).join(' ');

  const buttonContent = {
    idle: (<><span>SIGN IN</span> <ArrowRight size={18} /></>),
    loading: (<><Loader2 size={18} className="spin" /> <span>Signing in...</span></>),
    success: (<><CheckCircle size={18} /> <span>Welcome!</span></>),
    error: (<><XCircle size={18} /> <span>Try again</span></>)
  };

  const activeBtnState = btnState;

  const handleResendVerification = async () => {
    setLoading(true);
    const { authAPI } = await import('../services/api');
    try {
      await authAPI.resendVerification({ email: formData.email });
      toast.success('Verification email sent!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend verification');
      setIsErrorShake(true);
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-split">
        {/* Left panel */}
        <aside className={`auth-left ${animated ? 'animated' : ''}`}>
          <div className="particles-container" ref={particlesRef} />
          <div className="auth-watermark">
            <Car size={280} strokeWidth={1} />
          </div>

          <div className="auth-brand">
            <div className="auth-brand-icon">
              <Car size={22} />
            </div>
            <span className="auth-brand-name">Chishtian Car Center</span>
          </div>

          <div className="auth-hero">
            <h2 className="auth-hero-title">
              Welcome<br />Back!
            </h2>
            <p className="auth-hero-desc">
              Sign in to browse our premium car collection, track your orders, and manage your favorites.
            </p>
            <ul className="auth-features">
              {FEATURES.map((item, i) => (
                <li
                  key={item}
                  className="auth-feature-item"
                  style={{ animationDelay: `${0.8 + i * 0.15}s` }}
                >
                  <span className="auth-feature-check">
                    <Check size={14} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="auth-testimonial" key={currentTestimonial}>
            <div className="auth-testimonial-inner">
              <p className="auth-testimonial-text">&ldquo;{TESTIMONIALS[currentTestimonial].text}&rdquo;</p>
              <div className="auth-testimonial-author">
                <div className="auth-testimonial-avatar">{TESTIMONIALS[currentTestimonial].initials}</div>
                <div>
                  <p className="auth-testimonial-name">{TESTIMONIALS[currentTestimonial].name}</p>
                  <p className="auth-testimonial-role">{TESTIMONIALS[currentTestimonial].role}</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Right panel */}
        <main className={`auth-right ${animated ? 'animated' : ''}`}>
          <div className="auth-form-wrap">
            <div className="auth-mobile-brand">
              <Car size={24} color="#58a6ff" />
              <span>Chishtian Car Center</span>
            </div>

            <h1 className="auth-form-title">Sign In</h1>
            <p className="auth-form-subtitle">Enter your credentials to access your account</p>

            {isSuccess && !requiresVerification && (
              <div className="mb-4 p-4 bg-green-500/10 border border-green-500/30 rounded-xl flex items-center gap-3 text-green-400">
                <CheckCircle size={20} />
                <span>Account verified! Please login with your password.</span>
              </div>
            )}

            {requiresVerification && (
              <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                <div className="flex items-start gap-3 text-amber-400 mb-3">
                  <AlertCircle size={20} className="shrink-0 mt-0.5" />
                  <div className="flex-1 text-sm">
                    <p className="font-semibold mb-1">Email not verified</p>
                    <p className="text-amber-500/80">Please check your inbox for the verification code to activate your account.</p>
                  </div>
                </div>
                <button 
                  onClick={handleResendVerification}
                  disabled={loading}
                  className="w-full py-2.5 px-4 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 font-medium rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin w-4 h-4" /> : null}
                  Resend Verification Email
                </button>
              </div>
            )}

            {error && !requiresVerification && (
              <div className="auth-error-box">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}

            {!requiresVerification && (
              <form onSubmit={handleSubmit}>
              <div
                className={`form-field-animated ${animated ? 'visible' : ''} ${isErrorShake ? 'shake-animation' : ''}`}
                style={{ transitionDelay: '200ms' }}
              >
                <label className="input-label" htmlFor="login-email">Email Address</label>
                <div className={`input-wrapper ${emailState === 'valid' || isValidEmail ? 'has-status' : ''}`}>
                  <input
                    id="login-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      validateEmail(e.target.value);
                    }}
                    className={emailInputClass}
                    required
                  />
                  <Mail className="input-icon" />
                  {(emailState === 'valid' || isValidEmail) && (
                    <CheckCircle className="input-status-icon valid" />
                  )}
                  {emailState === 'invalid' && formData.email.length >= 3 && (
                    <XCircle className="input-status-icon invalid" />
                  )}
                </div>
              </div>

              <div
                className={`form-field-animated ${animated ? 'visible' : ''} ${isErrorShake ? 'shake-animation' : ''}`}
                style={{ transitionDelay: '300ms' }}
              >
                <label className="input-label" htmlFor="login-password">Password</label>
                <div className="input-wrapper">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className={`input-field has-toggle ${error && formData.password ? 'invalid' : ''}`}
                    required
                  />
                  <Lock className="input-icon" />
                  <button
                    type="button"
                    className="input-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div
                className={`form-field-animated auth-checkbox-row ${animated ? 'visible' : ''}`}
                style={{ transitionDelay: '400ms' }}
              >
                <label className="auth-checkbox-label">
                  <input
                    type="checkbox"
                    className="custom-checkbox"
                    checked={formData.rememberMe}
                    onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                  />
                  Remember me
                </label>
                <Link to="/forgot-password" className="auth-link">Forgot password?</Link>
              </div>

              <div
                className={`form-field-animated ${animated ? 'visible' : ''}`}
                style={{ transitionDelay: '500ms' }}
              >
                <button
                  type="submit"
                  disabled={loading || isSuccess || btnState === 'loading'}
                  className={`auth-submit-btn ${activeBtnState} ${activeBtnState === 'error' ? 'error-state' : ''} ${activeBtnState === 'success' ? 'success' : ''}`}
                >
                  {buttonContent[activeBtnState] || buttonContent.idle}
                </button>
              </div>
            </form>
            )}

            <div
              className={`form-field-animated auth-footer ${animated ? 'visible' : ''}`}
              style={{ transitionDelay: '600ms' }}
            >
              Don&apos;t have an account?{' '}
              <Link to="/register" className="auth-link">Create account →</Link>
            </div>

            <p
              className={`form-field-animated auth-footer-muted ${animated ? 'visible' : ''}`}
              style={{ transitionDelay: '700ms' }}
            >
              Are you an admin?{' '}
              <Link to="/admin/login" className="auth-link">Admin Portal →</Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Login;
