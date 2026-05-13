import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthFeedback, googleLoginUser, loginUser, sendLoginOtp, verifyLoginOtp } from '../redux/slices/authSlice';
import { roleIsAdmin } from './pageUtils';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user, status, otpStatus, error, message } = useSelector((state) => state.auth);
  const [otpMode, setOtpMode] = useState(false);
  const [emailForm, setEmailForm] = useState({ email: '', password: '' });
  const [otpForm, setOtpForm] = useState({ mobileNumber: '', otp: '' });
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    dispatch(clearAuthFeedback());
  }, [dispatch]);


  useEffect(() => {
    if (token && (user?.email || user?.userId || user?.id)) {
      const fallback = roleIsAdmin(user.role) ? '/admin/overview' : '/dashboard';
      const dest = location.state?.from?.pathname;
      navigate(dest && dest !== '/' ? dest : fallback, { replace: true });
    }
  }, [token, user, navigate, location.state]);

  const submitEmail = (event) => {
    event.preventDefault();
    setLocalError(null);
    dispatch(loginUser(emailForm));
  };

  const submitOtpSend = (event) => {
    event.preventDefault();
    sendOtpToMobile();
  };

  const sendOtpToMobile = () => {
    setLocalError(null);
    const mobileNumber = otpForm.mobileNumber.replace(/\D/g, '').slice(-10);
    if (mobileNumber.length !== 10) {
      setLocalError('Enter a valid 10-digit mobile number.');
      return;
    }
    dispatch(sendLoginOtp({ mobileNumber }));
  };

  const submitOtpVerify = (event) => {
    event.preventDefault();
    setLocalError(null);
    dispatch(verifyLoginOtp({
      mobileNumber: otpForm.mobileNumber.replace(/\D/g, '').slice(-10),
      otp: otpForm.otp,
    }));
  };

  const resendOtp = () => {
    setOtpForm((current) => ({ ...current, otp: '' }));
    sendOtpToMobile();
  };

  const handleGoogle = async (credentialResponse) => {
    try {
      setLocalError(null);
      const cred = credentialResponse?.credential;
      if (!cred) {
        setLocalError('Google did not return a credential. Refresh the page and try again, or use email login.');
        return;
      }
      const decoded = jwtDecode(cred);
      const email = decoded.email;
      if (!email) {
        setLocalError('Google account has no email. Use a different Google account or email login.');
        return;
      }
      const authUser = await dispatch(googleLoginUser({
        email,
        name: decoded.name || decoded.given_name || decoded.email?.split('@')[0] || 'Google User',
      })).unwrap();
      const fallback = roleIsAdmin(authUser?.role) ? '/admin/overview' : '/dashboard';
      const dest = location.state?.from?.pathname;
      navigate(dest && dest !== '/' ? dest : fallback, { replace: true });
    } catch (err) {
      const msg = typeof err === 'string' ? err : err?.message;
      setLocalError(msg || 'Google sign-in failed. Please try email login instead.');
      console.error('Google login error:', err);
    }
  };

  const toggleOtpMode = () => {
    setOtpMode((value) => !value);
    setLocalError(null);
    dispatch(clearAuthFeedback());
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Welcome back</h1>
        <p>Sign in to continue managing your recharges and payments.</p>

        {(localError || error) && (
          <div className="alert">
            {localError || (typeof error === 'string' ? error : Object.values(error || {}).join(', ') || 'An error occurred')}
          </div>
        )}
        {message && <div className="alert success-alert">{message}</div>}

        {!otpMode && (
          <form className="form" onSubmit={submitEmail}>
            <div className="field">
              <label>Email</label>
              <input type="email" value={emailForm.email} onChange={(event) => setEmailForm({ ...emailForm, email: event.target.value })} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={emailForm.password} onChange={(event) => setEmailForm({ ...emailForm, password: event.target.value })} required />
            </div>
            <button className="btn" disabled={status === 'loading'}>{status === 'loading' ? 'Signing in...' : 'Sign In'}</button>
          </form>
        )}

        {!otpMode && (
          <>
            <div className="auth-divider"><span>or</span></div>
            <div className="google-wrap">
              <GoogleLogin
                onSuccess={handleGoogle}
                onError={() => setLocalError('Google sign-in was blocked. If you see an "origin_mismatch" error, the app owner needs to register this site\'s URL in Google Cloud Console. Please use email login instead.')}
                text="continue_with"
                width="360"
                disabled={status === 'loading'}
              />
            </div>
          </>
        )}

        <div className="auth-switch">
          <button type="button" onClick={toggleOtpMode}>
            {otpMode ? 'Use email and password' : 'Use mobile OTP instead'}
          </button>
        </div>

        {otpMode && (
          <div className="otp-panel">
            <div className="section-title">
              <div>
                <h2>Mobile OTP</h2>
                <p>Use the mobile number linked to your account.</p>
              </div>
            </div>
            <form className="form" onSubmit={otpStatus === 'sent' ? submitOtpVerify : submitOtpSend}>
              <div className="field">
                <label>Mobile Number</label>
                <input value={otpForm.mobileNumber} onChange={(event) => setOtpForm({ ...otpForm, mobileNumber: event.target.value.replace(/\D/g, '').slice(0, 10) })} required />
              </div>
              {otpStatus === 'sent' && (
                <div className="field">
                  <label>OTP</label>
                  <input value={otpForm.otp} onChange={(event) => setOtpForm({ ...otpForm, otp: event.target.value.replace(/\D/g, '').slice(0, 6) })} required />
                  <p className="field-hint">Enter the 6-digit code sent to the email registered with this mobile number.</p>
                </div>
              )}
              <div className="otp-actions">
                <button className="btn" disabled={otpStatus === 'loading'}>
                  {otpStatus === 'sent' ? 'Verify OTP' : 'Send OTP'}
                </button>
                {otpStatus === 'sent' && (
                  <button type="button" className="btn btn-ghost" onClick={resendOtp} disabled={otpStatus === 'loading'}>
                    Resend OTP
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        <p className="auth-links">
          <Link to="/forgot-password">Forgot password?</Link>
          {' '}New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
