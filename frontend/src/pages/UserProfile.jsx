import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, updatePassword, updateProfile } from '../redux/slices/authSlice';

const UserProfile = () => {
  const dispatch = useDispatch();
  const { profile, user, status, error, message } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ fullName: user?.fullName || user?.name || '', mobileNumber: user?.mobileNumber || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => { dispatch(fetchProfile()); }, [dispatch]);
  
  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || user.name || '',
        mobileNumber: user.mobileNumber || ''
      });
    }
  }, [user]);
  const source = profile || user || {};

  return (
    <div className="page">
      <div className="section-title"><div><h1>Profile</h1><p>Manage account details and password.</p></div></div>
      {error && <div className="alert">{error}</div>}
      {message && <div className="alert success-alert">{message}</div>}
      <div className="grid grid-2">
        <form className="card form" onSubmit={(e) => { e.preventDefault(); dispatch(updateProfile(form)); }}>
          <h3>Personal information</h3>
          <div className="field"><label>Email</label><input value={source.email || ''} disabled /></div>
          <div className="field"><label>Full Name</label><input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
          <div className="field"><label>Mobile Number</label><input value={form.mobileNumber} onChange={(e) => setForm({ ...form, mobileNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })} required /></div>
          <div className="form-actions">
            <button type="button" className="btn btn-muted" onClick={() => setForm({ fullName: source.fullName || source.name || '', mobileNumber: source.mobileNumber || '' })}>Load Current Details</button>
            <button className="btn btn-primary" disabled={status === 'loading'}>
              {status === 'loading' ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
        <form className="card form" onSubmit={(e) => { e.preventDefault(); dispatch(updatePassword(passwords)); }}>
          <h3>Password</h3>
          <div className="field"><label>Current Password</label><input type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required /></div>
          <div className="field"><label>New Password</label><input type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required /></div>
          <div className="form-actions">
            <button className="btn btn-primary" disabled={status === 'loading'}>
              {status === 'loading' ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserProfile;
