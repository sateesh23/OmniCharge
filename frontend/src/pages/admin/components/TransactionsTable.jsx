import { motion } from 'framer-motion';
import { Zap, Wallet, ArrowRight, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

const transactions = [
  { id: 'TXN12345', type: 'Recharge', detail: 'Jio Prepaid', amount: 'INR 299', status: 'Success', time: '2m ago', icon: Zap, iconColor: '#f59e0b' },
  { id: 'TXN12344', type: 'Payment', detail: 'Airtel Prepaid', amount: 'INR 199', status: 'Success', time: '15m ago', icon: Wallet, iconColor: '#10b981' },
  { id: 'TXN12343', type: 'Recharge', detail: 'Vi Prepaid', amount: 'INR 249', status: 'Pending', time: '28m ago', icon: Zap, iconColor: '#6366f1' },
  { id: 'TXN12342', type: 'Payment', detail: 'BSNL Topup', amount: 'INR 349', status: 'Failed', time: '1h ago', icon: Wallet, iconColor: '#ef4444' },
  { id: 'TXN12341', type: 'Recharge', detail: 'Jio Prepaid', amount: 'INR 199', status: 'Success', time: '2h ago', icon: Zap, iconColor: '#f59e0b' },
];

const TransactionsTable = () => {
  return (
    <div className="card-premium table-section">
      <div className="section-header-compact">
        <h3>Recent Transactions <span className="info-icon"><Info size={14} /></span></h3>
        <Link to="/admin/recharges" className="view-all">View All</Link>
      </div>

      <div className="table-responsive">
        <table className="premium-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>TYPE</th>
              <th>OPERATOR / USER</th>
              <th>AMOUNT</th>
              <th>STATUS</th>
              <th>TIME</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx, i) => (
              <motion.tr 
                key={tx.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <td className="tx-id">{tx.id}</td>
                <td>
                  <div className="tx-type">
                    <div className="type-icon" style={{ background: `${tx.iconColor}20`, color: tx.iconColor }}>
                      <tx.icon size={14} />
                    </div>
                    <span>{tx.type}</span>
                  </div>
                </td>
                <td className="tx-detail">{tx.detail}</td>
                <td className="tx-amount">{tx.amount}</td>
                <td>
                  <span className={`status-badge ${tx.status.toLowerCase()}`}>
                    {tx.status}
                  </span>
                </td>
                <td className="tx-time">{tx.time}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionsTable;
