import { motion } from 'framer-motion';
import { UserPlus, PlusCircle, LayoutGrid, Zap, Send, FileText, Info } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const QuickActions = () => {
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const actions = [
    { label: 'Add User', icon: UserPlus, color: '#6366f1', to: '/admin/users', adminOnly: true },
    { label: 'Add Operator', icon: PlusCircle, color: '#8b5cf6', to: '/admin/operators', adminOnly: true },
    { label: 'Add Plan', icon: LayoutGrid, color: '#10b981', to: '/admin/plans', adminOnly: true },
    { label: 'Add Recharge', icon: Zap, color: '#f59e0b', to: '/admin/recharges', adminOnly: false },
    { label: 'Send Notification', icon: Send, color: '#ef4444', to: '/admin/notifications', adminOnly: false },
    { label: 'View Reports', icon: FileText, color: '#0ea5e9', to: '/admin/overview', adminOnly: false },
  ];

  return (
    <div className="card-premium quick-actions-section">
      <div className="section-header-compact">
        <h3>Quick Actions <span className="info-icon"><Info size={14} /></span></h3>
      </div>

      <div className="actions-grid">
        {actions.map((action, i) => {
          if (action.adminOnly && !isAdmin) return null;

          return (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link to={action.to} className="action-btn" style={{ '--btn-color': action.color }}>
                <div className="action-icon">
                  <action.icon size={18} />
                </div>
                <span>{action.label}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;
