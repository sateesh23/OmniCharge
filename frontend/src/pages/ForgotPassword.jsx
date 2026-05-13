import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { forgotPassword } from '../redux/slices/authSlice';

const ForgotPassword = () => {
  const dispatch = useDispatch();
  const { status, error, message } = useSelector((state) => state.auth);
  const [email, setEmail] = useState('');

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Forgot password</h1>
        <p>Enter your email to begin password recovery.</p>
        {error && <div className="alert">{error}</div>}
        {message && <div className="alert success-alert">{message}</div>}
        <form className="form" onSubmit={(event) => { event.preventDefault(); dispatch(forgotPassword({ email })); }}>
          <div className="field"><label>Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <button className="btn" disabled={status === 'loading'}>Send Reset Request</button>
        </form>
        <p><Link to="/reset-password">Have reset approval?</Link> <Link to="/login">Back to login</Link></p>
      </div>
    </div>
  );
};

export default ForgotPassword;
