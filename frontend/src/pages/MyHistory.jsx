import { useEffect, useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import rechargeService from '../services/rechargeService';
import { dateTime, listFrom, money, userIdOf } from './pageUtils';

const MyHistory = () => {
  const { user } = useSelector((state) => state.auth);
  const [status, setStatus] = useState('');
  const [mobile, setMobile] = useState('');
  const [operator, setOperator] = useState('');
  const [recharges, setRecharges] = useState([]);
  const [page, setPage] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // For frontend filtering of the current page results
  const [appliedFilters, setAppliedFilters] = useState({ mobile: '', operator: '', status: '' });

  const load = () => {
    setLoading(true);
    const uid = userIdOf(user);
    const params = { page, size: 50, sortBy: 'rechargeDate', dir: 'desc' };
    
    rechargeService.byUser(uid, params).then((rechargePayload) => {
      setRecharges(listFrom(rechargePayload));
      setLoading(false);
    }).catch((err) => {
      setError(err.message);
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
  }, [page, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredRecharges = useMemo(() => {
    return recharges.filter(r => {
      const matchStatus = !appliedFilters.status || r.status === appliedFilters.status;
      const matchMobile = !appliedFilters.mobile || r.mobileNumber.includes(appliedFilters.mobile);
      const matchOperator = !appliedFilters.operator || r.operatorName.toLowerCase().includes(appliedFilters.operator.toLowerCase());
      return matchStatus && matchMobile && matchOperator;
    });
  }, [recharges, appliedFilters]);

  const handleApplyFilters = () => {
    setAppliedFilters({ mobile, operator, status });
  };

  return (
    <div className="page">
      <header className="section-title">
        <div>
          <span className="eyebrow">Financial Logs</span>
          <h1>Activity History</h1>
          <p>Monitor your mobile recharges with real-time filters.</p>
        </div>
      </header>

      {error && <div className="alert" style={{ marginBottom: '1.5rem' }}>{error}</div>}

      <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div className="grid grid-4" style={{ alignItems: 'flex-end' }}>
          <div className="field">
            <label>STATUS</label>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Any Status</option>
              <option>PENDING</option>
              <option>SUCCESS</option>
              <option>FAILED</option>
              <option>CANCELLED</option>
            </select>
          </div>
          <div className="field">
            <label>MOBILE NUMBER</label>
            <input className="input" placeholder="e.g. 98765..." value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} />
          </div>
          <div className="field">
            <label>OPERATOR</label>
            <input className="input" placeholder="e.g. Jio, Airtel..." value={operator} onChange={(e) => setOperator(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={handleApplyFilters}>
            {loading ? <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div> : 'Apply Filters'}
          </button>
        </div>
      </div>

      <div className="card table-wrap" style={{ padding: '0', overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Date & Time</th>
              <th>Target Mobile</th>
              <th>Operator</th>
              <th>Plan Name</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecharges.length ? filteredRecharges.map((item) => (
              <tr key={item.id}>
                <td><code style={{ color: 'var(--primary)', fontWeight: 800 }}>#RECH-{item.id}</code></td>
                <td style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{dateTime(item.rechargeDate)}</td>
                <td style={{ fontWeight: 700 }}>{item.mobileNumber}</td>
                <td>{item.operatorName}</td>
                <td style={{ fontSize: '0.85rem' }}>{item.planName}</td>
                <td style={{ fontWeight: 800, color: 'var(--primary)' }}>{money(item.amount)}</td>
                <td><span className={`status-badge status-${item.status}`}>{item.status}</span></td>
                <td>
                  {item.status === 'PENDING' && (
                    <button className="btn btn-ghost btn-small" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={() => rechargeService.cancel(item.id).then(load)}>Cancel</button>
                  )}
                </td>
              </tr>
            )) : (
              <tr><td colSpan="8" className="empty">No recharge matching your criteria.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination" style={{ marginTop: '3rem', display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'center' }}>
        <button className="btn btn-ghost" disabled={page === 0} onClick={() => setPage((v) => Math.max(0, v - 1))} style={{ padding: '0.75rem 1.5rem' }}>Previous</button>
        <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--muted)' }}>PAGE {page + 1}</span>
        <button className="btn btn-ghost" onClick={() => setPage((v) => v + 1)} style={{ padding: '0.75rem 1.5rem' }}>Next</button>
      </div>
    </div>
  );
};

export default MyHistory;
