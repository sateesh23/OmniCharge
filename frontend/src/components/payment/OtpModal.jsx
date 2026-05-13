import { useEffect, useRef, useState } from 'react';

const OtpModal = ({ open, paymentId, otpSentTo, otpMessage, loading, error, onVerify, onClose }) => {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [seconds, setSeconds] = useState(90);
  const refs = useRef([]);

  useEffect(() => {
    if (!open) return undefined;
    const focusTimer = setTimeout(() => refs.current[0]?.focus(), 0);
    return () => clearTimeout(focusTimer);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [open]);

  if (!open) return null;

  const setDigit = (index, value) => {
    const next = [...digits];
    next[index] = value.replace(/\D/g, '').slice(-1);
    setDigits(next);
    if (next[index] && index < 5) refs.current[index + 1]?.focus();
  };

  const pasteDigits = (value) => {
    const next = value.replace(/\D/g, '').slice(0, 6).split('');
    if (!next.length) return;
    setDigits([...next, ...Array(6 - next.length).fill('')]);
    refs.current[Math.min(next.length, 5)]?.focus();
  };

  const submit = (event) => {
    event.preventDefault();
    onVerify({ paymentId, otp: digits.join('') });
  };

  const destinationLabel = otpSentTo || 'registered email';

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="section-title">
          <div>
            <h2>Verify payment</h2>
            {otpMessage ? (
              <p>{otpMessage}</p>
            ) : (
              <p>A 6-digit OTP has been sent to <strong>{destinationLabel}</strong>.</p>
            )}
          </div>
        </div>
        {error && <div className="alert">{error}</div>}
        <form className="form" onSubmit={submit}>
          <div className="otp-grid">
            {digits.map((digit, index) => (
              <input
                key={`otp-${index}`}
                ref={(node) => { refs.current[index] = node; }}
                value={digit}
                onChange={(event) => setDigit(index, event.target.value)}
                onPaste={(event) => {
                  event.preventDefault();
                  pasteDigits(event.clipboardData.getData('text'));
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Backspace' && !digits[index] && index > 0) refs.current[index - 1]?.focus();
                }}
                inputMode="numeric"
                maxLength={1}
                required
              />
            ))}
          </div>
          <p>Code expires in {seconds}s.</p>
          <div className="actions">
            <button className="btn" disabled={loading || digits.join('').length !== 6}>{loading ? 'Verifying...' : 'Verify OTP'}</button>
            <button className="btn btn-muted" type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OtpModal;
