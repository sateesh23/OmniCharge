import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { Bell } from 'lucide-react';

import ThemeToggle from '../common/ThemeToggle';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notification);
  const displayName = user?.fullName || user?.name || user?.email || 'User';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <header className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 'var(--container)', margin: '0 auto' }}>
        <Link to="/" className="brand" aria-label="OmniCharge home">
          <span>OmniCharge</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <ThemeToggle />
          {token ? (
            <>
              <NavLink to="/notifications" className="nav-bell" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span style={{ position: 'absolute', top: '-5px', right: '-10px', background: 'var(--primary)', color: '#fff', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '10px', fontWeight: 900 }}>
                    {unreadCount}
                  </span>
                )}
              </NavLink>
              <div style={{ height: '24px', width: '1px', background: 'var(--border)', margin: '0 0.5rem' }}></div>
              <span className="nav-user" style={{ border: 'none', padding: 0 }}>{displayName}</span>
              <button type="button" className="btn btn-ghost btn-small" onClick={handleLogout} style={{ padding: '0.5rem 1rem' }}>Sign Out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <Link to="/register" className="btn btn-primary btn-small">Get Started</Link>
            </>
          )}
        </nav>
      </div>
    </header>

  );
};

export default Navbar;
