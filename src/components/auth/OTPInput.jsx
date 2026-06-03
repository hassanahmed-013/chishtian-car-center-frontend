import { useRef, useEffect } from 'react';

const OTP_LENGTH = 6;

const OTPInput = ({ value, onChange, disabled = false, hasError = false, onComplete }) => {
  const inputRefs = useRef([]);

  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => value[i] || '');

  useEffect(() => {
    if (!disabled) {
      inputRefs.current[0]?.focus();
    }
  }, [disabled]);

  useEffect(() => {
    if (value.length === OTP_LENGTH && onComplete) {
      onComplete(value);
    }
  }, [value, onComplete]);

  const updateOTP = (index, char) => {
    const digit = char.replace(/\D/g, '').slice(-1);
    const arr = digits.slice();
    arr[index] = digit;
    onChange(arr.join('').slice(0, OTP_LENGTH));
  };

  const handleInput = (index, e) => {
    const val = e.target.value;
    if (!val) {
      updateOTP(index, '');
      return;
    }
    const lastChar = val.slice(-1);
    updateOTP(index, lastChar);
    if (lastChar && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        updateOTP(index - 1, '');
      } else {
        updateOTP(index, '');
      }
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    onChange(pasted);
    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  return (
    <div className={`otp-input-group ${hasError ? 'otp-input-group--error shake-animation' : ''}`}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => { inputRefs.current[index] = el; }}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          value={digit}
          disabled={disabled}
          className="otp-digit-input"
          aria-label={`Digit ${index + 1}`}
          onChange={(e) => handleInput(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
};

export default OTPInput;
