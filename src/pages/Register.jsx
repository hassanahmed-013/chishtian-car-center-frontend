import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User, Mail, Lock, Eye, EyeOff, Phone, MapPin, Calendar,
  AlertCircle, Car, ArrowRight, CheckCircle, Users, Check,
  Loader2, XCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import OTPScreen from '../components/auth/OTPScreen';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import '../styles/auth.css';
import '../styles/otp.css';

const TESTIMONIALS = [
  { text: "Registered in minutes and found my perfect car the same day! Incredible experience.", initials: "SA", name: "Sara Ahmed", role: "New Member" },
  { text: "The most professional car platform I have ever used. Highly recommended.", initials: "UK", name: "Usman Khalid", role: "Verified Buyer" }
];

const FieldWrap = ({ delay, children, className = '', animated }) => (
  <div
    className={`form-field-animated ${animated ? 'visible' : ''} ${className}`}
    style={{ transitionDelay: `${delay}ms` }}
  >
    {children}
  </div>
);

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const particlesRef = useRef(null);

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [animated, setAnimated] = useState(false);
  const [btnState, setBtnState] = useState('idle');
  const [emailState, setEmailState] = useState('idle');

  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', 'new-password': '', 'confirm-password': '',
    bday: '', sex: '', city: '', address: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [showOTP, setShowOTP] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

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
    const timer = setTimeout(() => {
      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const phoneInput = document.getElementById('phone');

      if (nameInput?.value && !formData.name) {
        setFormData(prev => ({ ...prev, name: nameInput.value }));
      }
      if (emailInput?.value && !formData.email) {
        setFormData(prev => ({ ...prev, email: emailInput.value }));
      }
      if (phoneInput?.value && !formData.phone) {
        setFormData(prev => ({ ...prev, phone: phoneInput.value }));
      }
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const isValidName = formData.name.trim().length >= 3;
  const isValidEmail = formData.email.trim() !== '' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const isValidPhone = /^\+92\d{10}$/.test(formData.phone.trim());
  const isValidDob = formData.bday.trim() !== '';
  const isValidGender = ['male', 'female', 'other'].includes(formData.sex);
  const isValidCity = formData.city.trim().length >= 2;
  const isValidAddress = formData.address.trim().length >= 5;
  const passMatch = formData['confirm-password'].length > 0 && formData['new-password'] === formData['confirm-password'];

  const pwdCriteria = {
    length: formData['new-password'].length >= 8,
    upper: /[A-Z]/.test(formData['new-password']),
    number: /[0-9]/.test(formData['new-password']),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(formData['new-password'])
  };
  const criteriaMet = Object.values(pwdCriteria).filter(Boolean).length;

  const step1Valid = isValidName && isValidEmail && isValidPhone
    && isValidDob && isValidGender && isValidCity && isValidAddress;
  const step2Valid = criteriaMet === 4 && passMatch && agreed;

  const handleNext = (e) => {
    e?.preventDefault();
    if (!step1Valid) {
      setError('Please fill in all required fields correctly before continuing.');
      return;
    }
    setError('');
    setDirection(1);
    setIsTransitioning(true);
    setTimeout(() => {
      setStep(2);
      setIsTransitioning(false);
    }, 300);
  };

  const handleBack = () => {
    setError('');
    setDirection(-1);
    setIsTransitioning(true);
    setTimeout(() => {
      setStep(1);
      setIsTransitioning(false);
    }, 300);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!step2Valid) return;

    setError('');
    setLoading(true);
    setBtnState('loading');

    await new Promise(resolve => setTimeout(resolve, 300));

    const result = await register({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData['new-password'],
      dateOfBirth: formData.bday,
      gender: formData.sex,
      city: formData.city,
      address: formData.address,
    });

    if (result.success && result.requiresVerification) {
      setOtpEmail(result.email || formData.email);
      setShowOTP(true);
      setBtnState('idle');
      setLoading(false);
      if (result.isPendingVerification) {
        toast('You have a pending verification. OTP resent to your email!', { icon: 'ℹ️' });
      } else {
        toast.success('Account created! Check your email for OTP.');
      }
      return;
    }

    if (result.success) {
      setIsSuccess(true);
      setBtnState('success');
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#388bfd', '#58a6ff', '#3fb950', '#ffffff']
      });
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } else {
      const msg = result.error || 'Registration failed';
      if (msg.includes('already exists')) {
        setError('This email is already registered. Please login instead.');
      } else {
        setError(msg);
      }
      setBtnState('error');
      setTimeout(() => setBtnState('idle'), 2000);
      setLoading(false);
    }
  };

  const handleOTPBack = () => {
    setShowOTP(false);
    setOtpEmail('');
    setError('');
    setBtnState('idle');
  };

  const handleOTPSuccess = () => {
    setIsSuccess(true);
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#388bfd', '#58a6ff', '#3fb950', '#ffffff']
    });
    setTimeout(() => {
      navigate('/login');
    }, 2500);
  };

  const stepContentClass = isTransitioning
    ? direction > 0
      ? 'step-content exiting-forward'
      : 'step-content exiting-backward'
    : 'step-content entering';

  const strengthClass = (level) => {
    if (criteriaMet < level) return '';
    if (criteriaMet < 3) return 'filled-weak';
    if (criteriaMet === 3) return 'filled-mid';
    return 'filled-strong';
  };

  const registerButtonContent = {
    idle: (<><span>CREATE ACCOUNT</span> <ArrowRight size={18} /></>),
    loading: (<><Loader2 size={18} className="spin" /> <span>Creating...</span></>),
    success: (<><CheckCircle size={18} /> <span>Account created!</span></>),
    error: (<><XCircle size={18} /> <span>Try again</span></>)
  };

  return (
    <div className="auth-page">
      <div className="auth-split">
        <aside className={`auth-left ${animated ? 'animated' : ''}`}>
          <div className="particles-container" ref={particlesRef} />
          <div className="auth-watermark" style={{ left: '-10%', right: 'auto', bottom: '-10%', top: 'auto' }}>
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
              Join Our<br />Community!
            </h2>
            <p className="auth-hero-desc">
              Create your account and get access to Pakistan&apos;s finest car dealership experience.
            </p>

            <div className="auth-steps">
              <div className="auth-step-row">
                <div className={`auth-step-badge ${step === 1 ? 'active' : step > 1 ? 'done' : 'pending'}`}>
                  {step > 1 ? <CheckCircle size={20} /> : '1'}
                </div>
                <div>
                  <p className={`auth-step-label ${step === 1 ? '' : 'muted'}`}>Personal Info</p>
                  <p className="auth-step-sublabel">All personal details required</p>
                </div>
              </div>
              <div className="auth-step-row">
                <div className={`auth-step-badge ${step === 2 ? 'active' : 'pending'}`}>2</div>
                <div>
                  <p className={`auth-step-label ${step === 2 ? '' : 'muted'}`}>Security</p>
                  <p className="auth-step-sublabel">Password &amp; terms</p>
                </div>
              </div>
            </div>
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

        <main className={`auth-right ${animated ? 'animated' : ''}`}>
          <div className="auth-form-wrap">
            <div className="auth-mobile-brand">
              <Car size={24} color="#58a6ff" />
              <span>Chishtian Car Center</span>
            </div>

            {!showOTP ? (
              <>
            <div className="auth-form-header-row">
              <h1 className="auth-form-title" style={{ marginBottom: 0 }}>Create Account</h1>
              <span className="auth-step-pill">Step {step}/2</span>
            </div>
            <p className="auth-form-subtitle">
              {step === 1 ? 'All fields are required — enter your personal information' : 'Set your password and accept the terms'}
            </p>

            {error && (
              <div className="auth-error-box">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}

            <div className="auth-step-container">
              {step === 1 ? (
                <form className={stepContentClass} onSubmit={handleNext} autoComplete="on" noValidate>
                  <FieldWrap delay={200} animated={animated}>
                    <label className="input-label input-label--required" htmlFor="name">Full Name</label>
                    <div className={`input-wrapper ${isValidName ? 'has-status' : ''}`}>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={`input-field ${isValidName ? 'valid' : ''}`}
                        required
                        minLength={3}
                      />
                      <User className="input-icon" />
                      {isValidName && <CheckCircle className="input-status-icon valid" />}
                    </div>
                  </FieldWrap>

                  <FieldWrap delay={280} animated={animated}>
                    <label className="input-label input-label--required" htmlFor="email">Email Address</label>
                    <div className={`input-wrapper ${emailState === 'valid' || isValidEmail ? 'has-status' : ''}`}>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={(e) => {
                          handleChange(e);
                          validateEmail(e.target.value);
                        }}
                        className={`input-field ${emailState === 'valid' || isValidEmail ? 'valid' : ''} ${emailState === 'invalid' && formData.email.length >= 3 ? 'invalid' : ''}`}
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
                  </FieldWrap>

                  <FieldWrap delay={360} animated={animated}>
                    <label className="input-label input-label--required" htmlFor="phone">Phone (+92...)</label>
                    <div className={`input-wrapper ${isValidPhone ? 'has-status' : ''}`}>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        className={`input-field ${isValidPhone ? 'valid' : ''}`}
                        required
                        pattern="\+92\d{10}"
                        title="Use format +92 followed by 10 digits (e.g. +923001234567)"
                      />
                      <Phone className="input-icon" />
                      {isValidPhone && <CheckCircle className="input-status-icon valid" />}
                    </div>
                  </FieldWrap>

                  <div className="auth-form-grid">
                    <FieldWrap delay={440} animated={animated}>
                      <label className="input-label input-label--required" htmlFor="bday">Date of Birth</label>
                      <div className={`input-wrapper ${isValidDob ? 'has-status' : ''}`}>
                        <input
                          id="bday"
                          name="bday"
                          type="date"
                          autoComplete="bday"
                          value={formData.bday}
                          onChange={handleChange}
                          className={`input-field date-field ${isValidDob ? 'valid' : ''}`}
                          required
                          max={new Date().toISOString().split('T')[0]}
                        />
                        <Calendar className="input-icon" />
                        {isValidDob && <CheckCircle className="input-status-icon valid" />}
                      </div>
                    </FieldWrap>
                    <FieldWrap delay={480} animated={animated}>
                      <label className="input-label input-label--required" htmlFor="sex">Gender</label>
                      <div className={`input-wrapper ${isValidGender ? 'has-status' : ''}`}>
                        <select
                          id="sex"
                          name="sex"
                          autoComplete="sex"
                          value={formData.sex}
                          onChange={handleChange}
                          className={`input-field select-field ${isValidGender ? 'valid' : ''}`}
                          required
                        >
                          <option value="" disabled>Select gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                        <Users className="input-icon" />
                        {isValidGender && <CheckCircle className="input-status-icon valid" />}
                      </div>
                    </FieldWrap>
                  </div>

                  <div className="auth-form-grid">
                    <FieldWrap delay={520} animated={animated}>
                      <label className="input-label input-label--required" htmlFor="city">City</label>
                      <div className={`input-wrapper ${isValidCity ? 'has-status' : ''}`}>
                        <input
                          id="city"
                          name="city"
                          type="text"
                          autoComplete="address-level2"
                          value={formData.city}
                          onChange={handleChange}
                          className={`input-field ${isValidCity ? 'valid' : ''}`}
                          required
                          minLength={2}
                        />
                        <MapPin className="input-icon" />
                        {isValidCity && <CheckCircle className="input-status-icon valid" />}
                      </div>
                    </FieldWrap>
                    <FieldWrap delay={560} animated={animated}>
                      <label className="input-label input-label--required" htmlFor="address">Address</label>
                      <div className={`input-wrapper ${isValidAddress ? 'has-status' : ''}`}>
                        <input
                          id="address"
                          name="address"
                          type="text"
                          autoComplete="street-address"
                          value={formData.address}
                          onChange={handleChange}
                          className={`input-field ${isValidAddress ? 'valid' : ''}`}
                          required
                          minLength={5}
                        />
                        <MapPin className="input-icon" />
                        {isValidAddress && <CheckCircle className="input-status-icon valid" />}
                      </div>
                    </FieldWrap>
                  </div>

                  <FieldWrap delay={600} animated={animated}>
                    <button
                      type="submit"
                      disabled={!step1Valid}
                      className="auth-submit-btn"
                    >
                      CONTINUE <ArrowRight size={18} />
                    </button>
                  </FieldWrap>
                </form>
              ) : (
                <form className={stepContentClass} onSubmit={handleSubmit} autoComplete="on" noValidate>
                  <FieldWrap delay={200} animated={animated}>
                    <label className="input-label input-label--required" htmlFor="new-password">Password</label>
                    <div className="input-wrapper">
                      <input
                        id="new-password"
                        name="new-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={formData['new-password']}
                        onChange={handleChange}
                        className="input-field has-toggle"
                        required
                      />
                      <Lock className="input-icon" />
                      <button
                        type="button"
                        className="input-toggle-btn"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <div className="pwd-strength-bars">
                      {[1, 2, 3, 4].map((level) => (
                        <div key={level} className={`pwd-strength-bar ${strengthClass(level)}`} />
                      ))}
                    </div>
                    <div className="pwd-criteria-grid">
                      <div className={`pwd-criteria-item ${pwdCriteria.length ? 'met' : ''}`}>
                        {pwdCriteria.length ? <Check size={12} /> : <span style={{ width: 12 }} />} 8+ characters
                      </div>
                      <div className={`pwd-criteria-item ${pwdCriteria.upper ? 'met' : ''}`}>
                        {pwdCriteria.upper ? <Check size={12} /> : <span style={{ width: 12 }} />} Uppercase
                      </div>
                      <div className={`pwd-criteria-item ${pwdCriteria.number ? 'met' : ''}`}>
                        {pwdCriteria.number ? <Check size={12} /> : <span style={{ width: 12 }} />} Number
                      </div>
                      <div className={`pwd-criteria-item ${pwdCriteria.special ? 'met' : ''}`}>
                        {pwdCriteria.special ? <Check size={12} /> : <span style={{ width: 12 }} />} Special char
                      </div>
                    </div>
                  </FieldWrap>

                  <FieldWrap delay={300} animated={animated}>
                    <label className="input-label input-label--required" htmlFor="confirm-password">Confirm Password</label>
                    <div className={`input-wrapper ${passMatch ? 'has-status' : ''}`}>
                      <input
                        id="confirm-password"
                        name="confirm-password"
                        type={showConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={formData['confirm-password']}
                        onChange={handleChange}
                        className={`input-field has-toggle ${formData['confirm-password'] && !passMatch ? 'invalid' : ''} ${passMatch ? 'valid' : ''}`}
                        required
                      />
                      <Lock className="input-icon" />
                      <button
                        type="button"
                        className="input-toggle-btn"
                        onClick={() => setShowConfirm(!showConfirm)}
                      >
                        {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                      {passMatch && <CheckCircle className="input-status-icon valid" />}
                    </div>
                  </FieldWrap>

                  <FieldWrap delay={400} animated={animated}>
                    <label className="auth-terms-label">
                      <input
                        type="checkbox"
                        className="custom-checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                        required
                      />
                      <span>
                        I agree to the <span className="auth-link-inline">Terms of Service</span> and{' '}
                        <span className="auth-link-inline">Privacy Policy</span>
                      </span>
                    </label>
                  </FieldWrap>

                  <FieldWrap delay={500} animated={animated}>
                    <div className="auth-btn-row">
                      <button type="button" onClick={handleBack} className="auth-submit-btn secondary">
                        BACK
                      </button>
                      <button
                        type="submit"
                        disabled={!step2Valid || loading || isSuccess}
                        className={`auth-submit-btn ${btnState} ${btnState === 'error' ? 'error-state' : ''} ${btnState === 'success' ? 'success' : ''}`}
                      >
                        {registerButtonContent[btnState] || registerButtonContent.idle}
                      </button>
                    </div>
                  </FieldWrap>
                </form>
              )}
            </div>

            <div className={`form-field-animated auth-footer ${animated ? 'visible' : ''}`} style={{ transitionDelay: '650ms' }}>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">Sign in →</Link>
            </div>
            </>
            ) : (
              <OTPScreen
                email={otpEmail}
                onBack={handleOTPBack}
                onSuccess={handleOTPSuccess}
                otpType="register"
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Register;
