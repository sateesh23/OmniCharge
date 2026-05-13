import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Users, Phone, Zap, CreditCard, Bell, TrendingUp, Download, Calendar } from 'lucide-react';
import { fetchDashboardStats } from '../../redux/slices/dashboardSlice';
import { money } from '../pageUtils';
import StatCard from './components/StatCard';
import RevenueChart from './components/RevenueChart';
import RechargePieChart from './components/RechargePieChart';
import TransactionsTable from './components/TransactionsTable';
import ActivityPanel from './components/ActivityPanel';
import QuickActions from './components/QuickActions';
import { StatSkeleton, ChartSkeleton, TableSkeleton } from './components/SkeletonLoaders';
import './AdminOverview.css';

const AdminOverview = () => {
  const dispatch = useDispatch();
  const { stats, status, error } = useSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const exportReport = () => {
    if (!stats) return;
    
    // Mock CSV data for the report
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Total Users', stats.users],
      ['Total Operators', stats.operators],
      ['Total Recharges', stats.recharges],
      ['Total Payments', stats.payments],
      ['Total Revenue', stats.paymentRevenue?.totalRevenue || 0],
      ['Total Notifications', stats.notifications],
    ];

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `omnicharge_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const statConfig = [
    { label: 'Users', value: stats?.users, icon: Users, color: '#6366f1', trend: { value: 12, direction: 'up' } },
    { label: 'Operators', value: stats?.operators, icon: Phone, color: '#8b5cf6', trend: { value: 8, direction: 'up' } },
    { label: 'Recharges', value: stats?.recharges, icon: Zap, color: '#f59e0b', trend: { value: 15, direction: 'up' } },
    { label: 'Payments', value: stats?.payments, icon: CreditCard, color: '#10b981', trend: { value: 10, direction: 'up' } },
    { label: 'Notifications', value: stats?.notifications, icon: Bell, color: '#ef4444', trend: { value: 7, direction: 'down' } },
    { label: 'Revenue', value: money(stats?.paymentRevenue?.totalRevenue || 0), icon: TrendingUp, color: '#0ea5e9', trend: { value: 18, direction: 'up' } },
  ];

  return (
    <div className="admin-overview-premium">
      <div className="overview-header">
        <div>
          <h1>System Overview</h1>
          <p className="desc">Monitor infrastructure health and transaction metrics in real-time.</p>
        </div>
        <div className="header-actions">
          <div className="date-picker-mock">
            <Calendar size={18} />
            <span>Apr 25 - May 2, 2026</span>
          </div>
          <button className="btn-export" onClick={exportReport}>
            <Download size={18} />
            Export Report
          </button>
        </div>
      </div>

      {error && <div className="alert danger-alert mb-2">{error}</div>}

      {/* Stats Row */}
      <div className="stats-grid-premium">
        {status === 'loading' 
          ? [1, 2, 3, 4, 5, 6].map(i => <StatSkeleton key={i} />)
          : statConfig.map(stat => <StatCard key={stat.label} {...stat} />)
        }
      </div>

      {/* Charts Row */}
      <div className="main-grid-premium">
        {status === 'loading' ? <ChartSkeleton /> : <RevenueChart />}
        {status === 'loading' ? <ChartSkeleton /> : <RechargePieChart />}
      </div>

      {/* Bottom Sections */}
      <div className="bottom-grid-premium">
        {status === 'loading' ? <TableSkeleton /> : <TransactionsTable />}
        
        <div className="side-stack">
          {status === 'loading' ? <div className="card-premium skeleton"><div className="skeleton-line lg" /></div> : <ActivityPanel />}
          {status === 'loading' ? <div className="card-premium skeleton"><div className="skeleton-line lg" /></div> : <QuickActions />}
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
