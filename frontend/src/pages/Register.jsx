import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthFeedback, googleLoginUser, registerUser, resendRegistrationOtp, verifyRegistrationOtp } from '../redux/slices/authSlice';
import { roleIsAdmin } from './pageUtils';
import { X } from 'lucide-react';

const empty = { fullName: '', email: '', password: '', mobileNumber: '' };

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status, otpStatus, error, message } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthFeedback());
  }, [dispatch]);

  const [form, setForm] = useState(empty);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [otp, setOtp] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const body = { ...form, mobileNumber: form.mobileNumber.replace(/\D/g, '').slice(-10) };
    dispatch(registerUser(body)).unwrap().then((response) => {
      setVerificationEmail(response?.email || body.email);
      setOtp('');
    }).catch(() => {});
  };

  const verifyOtp = (event) => {
    event.preventDefault();
    dispatch(verifyRegistrationOtp({ email: verificationEmail, otp })).unwrap().then((authUser) => {
      navigate(roleIsAdmin(authUser.role) ? '/admin/overview' : '/dashboard', { replace: true });
    }).catch(() => {});
  };

  const resendOtp = () => {
    dispatch(resendRegistrationOtp({ email: verificationEmail || form.email })).unwrap().then(() => {
      setOtp('');
    }).catch(() => {});
  };

  const [googleError, setGoogleError] = useState(null);

  const handleGoogle = async (credentialResponse) => {
    try {
      setGoogleError(null);
      const decoded = jwtDecode(credentialResponse.credential);
      const authUser = await dispatch(googleLoginUser({
        email: decoded.email, 
        name: decoded.name || decoded.given_name || decoded.email?.split('@')[0] || 'Google User'
      })).unwrap();
      navigate(roleIsAdmin(authUser.role) ? '/admin/overview' : '/dashboard', { replace: true });
    } catch (err) {
      setGoogleError(typeof err === 'string' ? err : 'Google sign-up failed. Please try email registration.');
      console.error('Google login error:', err);
    }
  };

  const getFieldError = (field) => {
    if (!error) return null;
    const match = error.match(new RegExp(`${field}: ([^|]+)`, 'i'));
    return match ? match[1].trim() : null;
  };

  const hasFieldErrors = error && (error.includes(':'));
  const generalError = !hasFieldErrors ? error : null;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create account</h1>
        <p>Create your OmniCharge account to manage recharges and payments.</p>
        {generalError && <div className="alert">{generalError}</div>}
        {message && <div className="alert success-alert">{message}</div>}
        {!verificationEmail ? (
          <>
            <form className="form" onSubmit={submit}>
              <div className="field">
                <label>Full Name</label>
                <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
                {getFieldError('fullName') && <div className="alert" style={{marginTop: '4px', fontSize: '12px'}}>{getFieldError('fullName')}</div>}
              </div>
              <div className="field">
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                {getFieldError('email') && <div className="alert" style={{marginTop: '4px', fontSize: '12px'}}>{getFieldError('email')}</div>}
              </div>
              <div className="field">
                <label>Mobile Number</label>
                <input inputMode="numeric" value={form.mobileNumber} onChange={(e) => setForm({ ...form, mobileNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10 digits" required />
                {getFieldError('mobileNumber') && <div className="alert" style={{marginTop: '4px', fontSize: '12px'}}>{getFieldError('mobileNumber')}</div>}
              </div>
              <div className="field">
                <label>Password</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" required />
                {getFieldError('password') && <div className="alert" style={{marginTop: '4px', fontSize: '12px'}}>{getFieldError('password')}</div>}
              </div>
              <button className="btn" disabled={status === 'loading'}>{status === 'loading' ? 'Creating...' : 'Create Account'}</button>
            </form>
            <div className="auth-divider"><span>or</span></div>
            {googleError && <div className="alert" style={{marginBottom: '0.75rem'}}>{googleError}</div>}
            <div className="google-wrap">
              <GoogleLogin
                onSuccess={handleGoogle}
                onError={() => setGoogleError('Google sign-in was blocked. If you see an "origin_mismatch" error, the app owner needs to add this site\'s URL to the Google Cloud Console OAuth settings. Please use email registration instead.')}
                text="signup_with"
                width="360"
              />
            </div>
          </>
        ) : (
          <form className="form otp-panel" onSubmit={verifyOtp}>
            <button type="button" className="otp-close" onClick={() => setVerificationEmail('')}>
              <X size={20} />
            </button>
            <div className="section-title">
              <h2>Verify Email</h2>
              <p>Enter the 6-digit OTP sent to {verificationEmail}.</p>
            </div>
            <div className="field">
              <label>OTP</label>
              <input inputMode="numeric" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} required />
            </div>
            <div className="otp-actions">
              <button className="btn" disabled={status === 'loading' || otp.length !== 6}>
                {status === 'loading' ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={resendOtp} disabled={otpStatus === 'loading'}>
                {otpStatus === 'loading' ? 'Sending...' : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
        <p className="auth-links">Already registered? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
};

export default Register;
