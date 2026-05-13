import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

const data = [
  { name: 'Apr 25', revenue: 2100 },
  { name: 'Apr 26', revenue: 2800 },
  { name: 'Apr 27', revenue: 2200 },
  { name: 'Apr 28', revenue: 3100 },
  { name: 'Apr 29', revenue: 2500 },
  { name: 'Apr 30', revenue: 3400 },
  { name: 'May 1', revenue: 3000 },
  { name: 'May 2', revenue: 4689 },
];

const RevenueChart = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="chart-container-premium"
    >
      <div className="chart-header">
        <div>
          <h3>Payment Revenue <span className="info-icon">ⓘ</span></h3>
          <h2 className="revenue-total">INR 4,689 <span className="trend-badge positive">+18%</span></h2>
          <p className="chart-subtitle">vs last 7 days</p>
        </div>
        <div className="chart-actions">
          <select className="chart-select">
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
          </select>
        </div>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'var(--text-faint)', fontSize: 12 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'var(--text-faint)', fontSize: 12 }}
              tickFormatter={(value) => `${value / 1000}K`}
            />
            <Tooltip 
              contentStyle={{ 
                background: 'var(--surface)', 
                border: '1px solid var(--border)', 
                borderRadius: '12px',
                boxShadow: 'var(--shadow-md)'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stroke="var(--primary)" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorRevenue)" 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default RevenueChart;
