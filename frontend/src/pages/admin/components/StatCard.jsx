import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const StatCard = ({ label, value, icon: Icon, trend, color }) => {
  const isPositive = trend?.direction === 'up';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="stat-card-premium"
      style={{ '--accent-color': color }}
    >
      <div className="stat-card-inner">
        <div className="stat-header">
          <div className="stat-icon-wrapper">
            <Icon size={24} />
          </div>
          {trend && (
            <div className={`stat-trend ${isPositive ? 'positive' : 'negative'}`}>
              {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{trend.value}%</span>
            </div>
          )}
        </div>
        
        <div className="stat-body">
          <h4 className="stat-label">{label}</h4>
          <h2 className="stat-value">{value}</h2>
          <p className="stat-comparison">vs last 7 days</p>
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
