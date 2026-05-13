import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { setAuthStorage } from '../services/api';

const adminCredentials = {
  fullName: 'Admin User',
  email: 'admin@omnicharge.com',
  password: 'admin123',
  mobileNumber: '9000000001',
};

const AdminSetup = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const createAdmin = async () => {
    try {
      setStatus('loading');
      setMessage('');
      const response = await authService.registerFirstAdmin(adminCredentials);
      setAuthStorage(response);
      setMessage('First admin created and signed in.');
      navigate('/admin/overview', { replace: true });
    } catch (error) {
      setMessage(error?.response?.data?.message || error?.message || 'Admin already exists. Use login with the credentials below.');
      setStatus('failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Admin setup</h1>
        <p>Create the first OmniCharge admin account.</p>
        {message && <div className={status === 'failed' ? 'alert' : 'alert success-alert'}>{message}</div>}
        <div className="actions">
          <button className="btn" onClick={createAdmin} disabled={status === 'loading'}>
            {status === 'loading' ? 'Creating...' : 'Create First Admin'}
          </button>
          <button className="btn btn-ghost" onClick={() => navigate('/login')}>Go to Login</button>
        </div>
      </div>
    </div>
  );
};

export default AdminSetup;
