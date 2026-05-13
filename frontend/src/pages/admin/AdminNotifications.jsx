import { useEffect, useState } from 'react';
import notificationService from '../../services/notificationService';
import { dateTime, listFrom, statusClass } from '../pageUtils';

const empty = { userId: '', mobileNumber: '', message: '', type: 'EMAIL' };

const AdminNotifications = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [count, setCount] = useState(0);
  const [error, setError] = useState('');

  const load = () => {
    notificationService.list().then((payload) => setItems(listFrom(payload))).catch((err) => setError(err.message));
    notificationService.count().then((value) => setCount(value?.count ?? value ?? 0)).catch(() => {});
  };
  useEffect(load, []);

  const send = (event) => {
    event.preventDefault();
    notificationService.send({ ...form, userId: Number(form.userId) }).then(() => { setForm(empty); load(); }).catch((err) => setError(err.message));
  };

  return (
    <div className="page">
      <div className="section-title"><div><h1>Notifications</h1><p>{count} notifications. Send, list, filter, mark-read, delete, and clear user notifications.</p></div></div>
      {error && <div className="alert">{error}</div>}
      <form className="card form" onSubmit={send}>
        <h3>Send Notification</h3>
        <div className="form-row"><div className="field"><label>User ID</label><input value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} required /></div><div className="field"><label>Mobile</label><input value={form.mobileNumber} onChange={(e) => setForm({ ...form, mobileNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })} required /></div></div>
        <div className="form-row"><div className="field"><label>Type</label><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option>SMS</option><option>EMAIL</option><option>PUSH</option></select></div><div className="field"><label>Message</label><input value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required /></div></div>
        <button className="btn">Send</button>
      </form>
      <div className="card" style={{ marginTop: '1rem', padding: '1.25rem 1.25rem 0' }}>
        <div className="table-wrap admin-notifications-wrap">
        <table className="table admin-notifications-table">
          <thead><tr><th>ID</th><th>User</th><th>Mobile</th><th>Type</th><th>Status</th><th>Read</th><th>Sent</th><th>Message</th><th>Actions</th></tr></thead>
          <tbody>{items.length ? items.map((item) => (
            <tr key={item.id}><td>#{item.id}</td><td>{item.userId}</td><td>{item.mobileNumber}</td><td>{item.type}</td><td><span className={statusClass(item.status)}>{item.status}</span></td><td>{String(item.readStatus)}</td><td>{dateTime(item.sentAt)}</td><td>{item.message}</td><td className="actions notification-actions"><button className="btn btn-muted" onClick={() => notificationService.markRead(item.id).then(load)}>Mark Read</button><button className="btn btn-danger" onClick={() => notificationService.delete(item.id).then(load)}>Delete</button></td></tr>
          )) : <tr><td colSpan="9" className="empty">No notifications found.</td></tr>}</tbody>
        </table>
        </div>
      </div>
    </div>
  );
};

export default AdminNotifications;
