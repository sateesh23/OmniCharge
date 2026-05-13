import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { resetPassword } from '../redux/slices/authSlice';

const ResetPassword = () => {
  const dispatch = useDispatch();
  const { status, error, message } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: '', newPassword: '', confirmPassword: '' });

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Reset password</h1>
        <p>Set a new password for your OmniCharge account.</p>
        {error && <div className="alert">{error}</div>}
        {message && <div className="alert success-alert">{message}</div>}
        <form className="form" onSubmit={(event) => { event.preventDefault(); dispatch(resetPassword(form)); }}>
          <div className="field"><label>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div className="field"><label>New Password</label><input type="password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} required /></div>
          <div className="field"><label>Confirm Password</label><input type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required /></div>
          <button className="btn" disabled={status === 'loading'}>Reset Password</button>
        </form>
        <p><Link to="/login">Back to login</Link></p>
      </div>
    </div>
  );
};

export default ResetPassword;
