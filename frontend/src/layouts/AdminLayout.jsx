import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/slices/authSlice';

import ThemeToggle from '../components/common/ThemeToggle';
import { 
  BarChart3, 
  Users, 
  Building2, 
  ClipboardList, 
  Zap, 
  CreditCard, 
  Bell, 
  Shield 
} from 'lucide-react';

const links = [
  { to: '/admin/overview', label: 'Overview', icon: <BarChart3 size={20} /> },
  { to: '/admin/users', label: 'Users', icon: <Users size={20} /> },
  { to: '/admin/operators', label: 'Operators', icon: <Building2 size={20} /> },
  { to: '/admin/plans', label: 'Plans', icon: <ClipboardList size={20} /> },
  { to: '/admin/recharges', label: 'Recharges', icon: <Zap size={20} /> },
  { to: '/admin/payments', label: 'Payments', icon: <CreditCard size={20} /> },
  { to: '/admin/notifications', label: 'Notifications', icon: <Bell size={20} /> },
];

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const pageTitle = links.find(l => l.to === location.pathname)?.label || 'Admin Console';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon" style={{ background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={18} color="#fff" fill="currentColor" />
          </div>
          <span>OmniAdmin</span>
        </div>
        
        <nav>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/admin/overview'}>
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
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <ThemeToggle />
            
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user?.fullName || 'Administrator'}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Super Admin Access</div>
            </div>
            
            <div style={{ height: '24px', width: '1px', background: 'var(--border)' }}></div>
            
            <button className="btn" style={{ 
              background: 'var(--danger)', color: '#fff', fontSize: '0.85rem', 
              padding: '0.5rem 1rem', fontWeight: 800, border: 'none', opacity: 0.9
            }} onClick={handleLogout}>Log Out</button>
          </div>
        </header>


        <div className="container" style={{ padding: '32px 24px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
