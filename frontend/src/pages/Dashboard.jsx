import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUnreadCount } from '../redux/slices/notificationSlice';
import rechargeService from '../services/rechargeService';
import paymentService from '../services/paymentService';
import { listFrom, money, userIdOf } from './pageUtils';
import { BookOpen, History, Settings } from 'lucide-react';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notification);
  const [recent, setRecent] = useState([]);
  const [revenue, setRevenue] = useState(0);

  useEffect(() => {
    const uid = userIdOf(user);
    if (!uid) return;
    dispatch(fetchUnreadCount(uid));
    
    Promise.all([
      rechargeService.byUser(uid, { page: 0, size: 5, sortBy: 'rechargeDate', dir: 'desc' }),
      paymentService.byUser(uid, { page: 0, size: 100, sortBy: 'createdAt', dir: 'desc' }).catch(() => ({ content: [] })),
    ]).then(([rechargePayload, paymentPayload]) => {
      const payments = listFrom(paymentPayload);
      const paidIds = new Set(payments.filter(i => i.status === 'SUCCESS').map(i => Number(i.rechargeId)));
      setRecent(listFrom(rechargePayload).map(item => paidIds.has(Number(item.id)) ? { ...item, status: 'SUCCESS' } : item));
      setRevenue(payments.filter(i => i.status === 'SUCCESS').reduce((s, i) => s + Number(i.amount || 0), 0));
    });
  }, [dispatch, user]);

  const stats = [
    { label: 'Total Spending', value: money(revenue), trend: '↑ 12.5%', color: 'var(--primary)' },
    { label: 'Active Recharges', value: recent.length, trend: 'Stable', color: 'var(--success)' },
    { label: 'Pending Alerts', value: unreadCount, trend: 'New', color: 'var(--warning)' },
    { label: 'Rewards Points', value: '1,250', trend: '+50 today', color: 'var(--primary)' },
  ];

  return (
    <div className="dashboard">
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>Welcome, {user?.fullName || user?.name || 'User'}!</h1>
        <p className="desc">Track your spending and manage your recharges seamlessly.</p>
      </div>

      {/* Stats Grid */}
      <div style={{ marginBottom: '2.5rem', display: 'flex', flexWrap: 'nowrap', gap: '1.5rem', alignItems: 'center' }}>
        {stats.map(s => (
          <div className="stat-card" key={s.label}>
            <span className="label">{s.label}</span>
            <div className="value">{s.value}</div>
            <div className="trend" style={{ color: s.color }}>{s.trend}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '2rem' }}>
        {/* Analytics & Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Chart Card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 style={{ margin: 0 }}>Spending Overview</h3>
              <select style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '0.5rem', fontSize: '0.85rem', fontWeight: 600 }}>
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
              </select>
            </div>
            <div style={{ height: '200px', width: '100%', position: 'relative' }}>
              <svg viewBox="0 0 800 200" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 180 Q 200 180, 300 100 T 600 60 T 800 20" fill="transparent" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" />
                <path d="M0 180 Q 200 180, 300 100 T 600 60 T 800 20 L 800 200 L 0 200 Z" fill="url(#grad)" />
              </svg>
            </div>
          </div>

          {/* Quick Action Tiles */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            {[
              { icon: <BookOpen size={24} />, label: 'Plans', route: '/browse-plans' },
              { icon: <History size={24} />, label: 'History', route: '/history' },
              { icon: <Settings size={24} />, label: 'Settings', route: '/profile' }
            ].map(act => (
              <div
                className="card"
                key={act.label}
                style={{ textAlign: 'center', padding: '1.25rem', cursor: 'pointer', transition: '0.2s' }}
                onClick={() => navigate(act.route)}
              >
                <div style={{ color: 'var(--primary)', marginBottom: '0.75rem', display: 'flex', justifyContent: 'center' }}>{act.icon}</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 800 }}>{act.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Transactions Card */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Recent Transactions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {recent.length ? recent.map(i => (
              <div className="activity-item" key={i.id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="activity-icon">{i.operatorName?.substring(0, 1).toUpperCase()}</div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{i.operatorName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{i.mobileNumber}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, color: 'var(--primary)', marginBottom: '0.25rem' }}>{money(i.amount)}</div>
                  <span className="status-badge status-success">Success</span>
                </div>
              </div>
            )) : <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No recent activity</p>}
          </div>
          <Link to="/history" style={{ display: 'block', marginTop: '2rem', textAlign: 'center', color: 'var(--primary)', fontWeight: 800, textDecoration: 'none', fontSize: '0.85rem' }}>View Full History →</Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
