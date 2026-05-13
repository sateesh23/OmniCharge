import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { logout } from '../redux/slices/authSlice';

import ThemeToggle from '../components/common/ThemeToggle';
import { 
  LayoutDashboard, 
  BookOpen, 
  Zap, 
  History, 
  Bell, 
  User as UserIcon
} from 'lucide-react';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { to: '/browse-plans', label: 'Browse Plans', icon: <BookOpen size={20} /> },
  { to: '/recharge', label: 'Recharge', icon: <Zap size={20} /> },
  { to: '/history', label: 'History', icon: <History size={20} /> },
  { to: '/notifications', label: 'Alerts', icon: <Bell size={20} /> },
  { to: '/profile', label: 'Profile', icon: <UserIcon size={20} /> },
];

const UserLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notification);

  useEffect(() => {
    if (user?.role === 'ROLE_ADMIN' || user?.role === 'ADMIN') {
      navigate('/admin/overview', { replace: true });
    }
  }, [user, navigate]);

  const pageTitle = links.find(l => l.to === location.pathname)?.label || 'OmniCharge';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Zap size={18} fill="currentColor" />
          </div>
          <span>OmniCharge</span>
        </div>
        
        <nav>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/dashboard'}>
              <span className="icon">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

      </aside>

      <main className="main-content" style={{ padding: 0 }}>
        {/* Top Navbar */}
        <header style={{ 
          height: '72px', background: 'var(--surface)', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 24px', position: 'sticky', top: 0, zIndex: 10
        }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>{pageTitle}</h2>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <ThemeToggle />
            
            <div style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => navigate('/notifications')}>
              <Bell size={20} />
              {unreadCount > 0 && (
                <span style={{ 
                  position: 'absolute', top: '-6px', right: '-6px', 
                  background: 'var(--primary)', color: '#fff', 
                  fontSize: '0.65rem', padding: '2px 5px', borderRadius: '10px', fontWeight: 900
                }}>{unreadCount}</span>
              )}
            </div>
            
            <div style={{ height: '24px', width: '1px', background: 'var(--border)' }}></div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>{user?.fullName || user?.name || 'User'}</span>
              <button className="btn" style={{ 
                background: 'var(--surface-alt)', color: 'var(--text-main)', fontSize: '0.85rem', 
                padding: '0.5rem 1rem', fontWeight: 800, border: 'none' 
              }} onClick={handleLogout}>Sign Out</button>
            </div>
          </div>
        </header>


        <div className="container" style={{ padding: '32px 24px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default UserLayout;
