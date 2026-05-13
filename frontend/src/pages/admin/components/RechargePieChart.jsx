import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from 'framer-motion';

const data = [
  { name: 'Mobile', value: 10, color: '#6366f1', percentage: '45.5%' },
  { name: 'DTH', value: 6, color: '#8b5cf6', percentage: '27.3%' },
  { name: 'Data Card', value: 4, color: '#10b981', percentage: '18.2%' },
  { name: 'Electricity', value: 2, color: '#f59e0b', percentage: '9.0%' },
];

const RechargePieChart = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="chart-container-premium pie-container"
    >
      <div className="chart-header">
        <h3>Recharge Distribution <span className="info-icon">ⓘ</span></h3>
      </div>

      <div className="pie-layout">
        <div className="pie-wrapper">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={8}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  background: 'var(--surface)', 
                  border: '1px solid var(--border)', 
                  borderRadius: '12px' 
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pie-center-label">
            <span className="pie-total">22</span>
            <span className="pie-label">Total</span>
          </div>
        </div>

        <div className="pie-legend">
          {data.map((item) => (
            <div key={item.name} className="legend-item">
              <div className="legend-left">
                <span className="legend-dot" style={{ background: item.color }} />
                <span className="legend-name">{item.name}</span>
              </div>
              <div className="legend-right">
                <span className="legend-percentage">{item.percentage}</span>
                <span className="legend-count">({item.value})</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default RechargePieChart;
