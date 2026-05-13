import { useEffect, useState } from 'react';
import rechargeService from '../../services/rechargeService';
import { dateTime, listFrom, money, statusClass } from '../pageUtils';

const AdminRecharges = () => {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('');
  const [operator, setOperator] = useState('');
  const [mobile, setMobile] = useState('');
  const [detailId, setDetailId] = useState('');
  const [detail, setDetail] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [count, setCount] = useState(0);
  const [error, setError] = useState('');

  const load = () => {
    const params = { page, size: 10 };
    const call = mobile ? rechargeService.byMobile(mobile, params) : operator ? rechargeService.byOperator(operator, params) : status ? rechargeService.byStatus(status, params) : rechargeService.list(params);
    call.then((payload) => setItems(listFrom(payload))).catch((err) => setError(err.message));
    rechargeService.count().then((value) => setCount(value?.count ?? value ?? 0)).catch(() => {});
    rechargeService.revenue().then(setRevenue).catch(() => {});
  };
  useEffect(load, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="page">
      <div className="section-title"><div><h1>Recharges</h1><p>{count} total recharges. Revenue: {money(revenue?.totalRevenue)}</p></div></div>
      {error && <div className="alert">{error}</div>}
      <div className="toolbar">
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Any status</option><option>PENDING</option><option>SUCCESS</option><option>FAILED</option><option>CANCELLED</option></select>
        <input className="input" placeholder="Operator filter" value={operator} onChange={(e) => setOperator(e.target.value)} />
        <input className="input" placeholder="Mobile filter" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} />
        <button className="btn btn-ghost" onClick={load}>Apply</button>
      </div>
      <div className="card" style={{ marginTop: '2.5rem', padding: '1.25rem 1.25rem 0' }}>
        <div className="table-wrap admin-recharges-wrap">
          <table className="table admin-recharges-table">
            <thead><tr><th>ID</th><th>User</th><th>Mobile</th><th>Operator</th><th>Plan</th><th>Amount</th><th>Method</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{items.length ? items.map((item) => (
              <tr key={item.id}><td>#{item.id}</td><td>{item.userId}</td><td>{item.mobileNumber}</td><td>{item.operatorName}</td><td>{item.planName}</td><td>{money(item.amount)}</td><td>{item.paymentMethod}</td><td>{dateTime(item.rechargeDate)}</td><td><span className={statusClass(item.status)}>{item.status}</span></td><td className="actions recharge-actions"><button className="btn btn-ghost" onClick={() => rechargeService.byId(item.id).then(setDetail)}>View</button><button className="btn btn-muted" onClick={() => rechargeService.cancel(item.id).then(load)}>Cancel</button><button className="btn btn-muted" onClick={() => rechargeService.updateStatus(item.id, 'SUCCESS').then(load)}>Success</button><button className="btn btn-danger" onClick={() => rechargeService.delete(item.id).then(load)}>Delete</button></td></tr>
            )) : <tr><td colSpan="10" className="empty">No recharges found.</td></tr>}</tbody>
          </table>
        </div>
        <div className="pagination" style={{ border: 'none', background: 'transparent', margin: 0, padding: '1rem 0', borderTop: '1px solid var(--border)', borderRadius: 0 }}>
          <button className="btn btn-muted" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span style={{ minWidth: '100px', textAlign: 'center' }}>Page {page + 1}</span>
          <button className="btn btn-muted" onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </div>
      <div className="grid grid-2" style={{ marginTop: '2.5rem' }}>
<div className="card form"><h3>Recharge Lookup</h3><input className="input" placeholder="Recharge ID" value={detailId} onChange={(e) => setDetailId(e.target.value)} /><button className="btn btn-ghost" onClick={() => rechargeService.byId(detailId).then(setDetail)}>Lookup</button></div><div className="card"><h3>Detail</h3><pre>{detail ? JSON.stringify(detail, null, 2) : 'Select View or lookup an ID.'}</pre></div></div>
    </div>
  );
};

export default AdminRecharges;
