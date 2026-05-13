import { useEffect, useState } from 'react';
import paymentService from '../../services/paymentService';
import { dateTime, listFrom, money, statusClass } from '../pageUtils';

const AdminPayments = () => {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('');
  const [method, setMethod] = useState('');
  const [revenue, setRevenue] = useState(null);
  const [count, setCount] = useState(0);
  const [error, setError] = useState('');

  const load = () => {
    const params = { page, size: 10, sortBy: 'createdAt', dir: 'desc' };
    const call = status ? paymentService.byStatus(status, params) : method ? paymentService.byMethod(method, params) : paymentService.list(params);
    call.then((payload) => setItems(listFrom(payload))).catch((err) => setError(err.message));
    paymentService.count().then((value) => setCount(value?.count ?? value ?? 0)).catch(() => {});
    paymentService.revenue().then(setRevenue).catch(() => {});
  };
  useEffect(load, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="page">
      <div className="section-title"><div><h1>Payments</h1><p>{count} payment records. Revenue: {money(revenue?.totalRevenue)}</p></div></div>
      {error && <div className="alert">{error}</div>}
      <div className="toolbar">
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Any status</option><option>PENDING</option><option>SUCCESS</option><option>FAILED</option></select>
        <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}><option value="">Any method</option><option>UPI</option><option>CREDIT_CARD</option><option>DEBIT_CARD</option><option>WALLET</option></select>
        <button className="btn btn-ghost" onClick={load}>Apply</button>
      </div>
      <div className="card" style={{ padding: '1.25rem 1.25rem 0' }}>
        <div className="table-wrap admin-payments-wrap">
          <table className="table admin-payments-table">
            <thead><tr><th>ID</th><th>Transaction</th><th>User</th><th>Recharge</th><th>Mobile</th><th>Amount</th><th>Method</th><th>Details</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{items.length ? items.map((item) => (
              <tr key={item.id}><td>#{item.id}</td><td>{item.transactionId}</td><td>{item.userId}</td><td>#{item.rechargeId}</td><td>{item.mobileNumber}</td><td>{money(item.amount)}</td><td>{item.paymentMethod}</td><td>{item.paymentDetails || '-'}</td><td>{dateTime(item.createdAt)}</td><td><span className={statusClass(item.status)}>{item.status}</span></td><td className="actions payment-actions"><button className="btn btn-danger" onClick={() => paymentService.delete(item.id).then(load)}>Delete</button></td></tr>
            )) : <tr><td colSpan="11" className="empty">No payments found.</td></tr>}</tbody>
          </table>
        </div>
        <div className="pagination" style={{ border: 'none', background: 'transparent', margin: 0, padding: '1rem 0', borderTop: '1px solid var(--border)', borderRadius: 0 }}>
          <button className="btn btn-muted" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span style={{ minWidth: '100px', textAlign: 'center' }}>Page {page + 1}</span>
          <button className="btn btn-muted" onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
};

export default AdminPayments;
