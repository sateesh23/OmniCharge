import { motion } from 'framer-motion';
import { UserPlus, CreditCard, CheckCircle, Bell, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

const activities = [
  { id: 1, type: 'User', message: 'New user registered', detail: 'Ravi Sharma has been added.', time: '10 min ago', icon: UserPlus, color: '#6366f1' },
  { id: 2, type: 'Payment', message: 'Payment received', detail: 'INR 500 received from Neha.', time: '25 min ago', icon: CreditCard, color: '#10b981' },
  { id: 3, type: 'Recharge', message: 'Recharge completed', detail: 'Jio recharge for 9876543210.', time: '35 min ago', icon: CheckCircle, color: '#f59e0b' },
  { id: 4, type: 'System', message: 'Notification sent', detail: 'Low balance alert sent to 5 users.', time: '1 hr ago', icon: Bell, color: '#8b5cf6' },
];

const ActivityPanel = () => {
  return (
    <div className="card-premium activity-section">
      <div className="section-header-compact">
        <h3>System Activity <span className="info-icon"><Info size={14} /></span></h3>
        <Link to="/admin/notifications" className="view-all">View All</Link>
      </div>

      <div className="activity-list">
        {activities.map((act, i) => (
          <motion.div 
            key={act.id} 
            className="activity-item"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="activity-icon" style={{ background: `${act.color}15`, color: act.color }}>
              <act.icon size={18} />
            </div>
            <div className="activity-content">
              <div className="activity-top">
                <span className="activity-msg">{act.message}</span>
                <span className="activity-time">{act.time}</span>
              </div>
              <p className="activity-detail">{act.detail}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ActivityPanel;
