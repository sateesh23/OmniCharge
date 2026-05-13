import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import authService from '../../services/authService';
import { registerAdminUser } from '../../redux/slices/authSlice';
import { dateTime, listFrom, statusClass } from '../pageUtils';

const emptyAdmin = { fullName: '', email: '', password: '', mobileNumber: '' };

const AdminUsers = () => {
  const dispatch = useDispatch();
  const { error: authError } = useSelector((state) => state.auth);
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [count, setCount] = useState(0);
  const [adminForm, setAdminForm] = useState(emptyAdmin);
  const [error, setError] = useState('');

  const load = () => {
    const call = search ? authService.searchUsers({ email: search, page, size: 10 }) : authService.users({ page, size: 10, sortBy: 'id', dir: 'asc' });
    call.then((payload) => setUsers(listFrom(payload))).catch((err) => setError(err.message));
    authService.usersCount().then((value) => setCount(value?.count ?? value ?? 0)).catch(() => {});
  };

  useEffect(load, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const submitAdmin = (event) => {
    event.preventDefault();
    dispatch(registerAdminUser({ ...adminForm, mobileNumber: adminForm.mobileNumber.replace(/\D/g, '').slice(-10) })).then(() => {
      setAdminForm(emptyAdmin);
      load();
    });
  };

  return (
    <div className="page">
      <div className="section-title"><div><h1>Users</h1><p>{count} registered users. Search, inspect, toggle, delete, or create admins.</p></div></div>
      {(error || authError) && <div className="alert">{error || authError}</div>}
      <div className="toolbar">
        <input className="input" placeholder="Search by email" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-ghost" onClick={load}>Search</button>
      </div>
      <div className="card" style={{ marginTop: '2.5rem', padding: '1.75rem 1.75rem 0 1.75rem' }}>
        <div className="table-wrap" style={{ overflowX: 'auto', paddingBottom: '1.75rem' }}>
          <table className="table">
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Mobile</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {users.length ? users.map((item) => (
                <tr key={item.id}>
                  <td>#{item.id}</td><td>{item.fullName}</td><td>{item.email}</td><td>{item.mobileNumber}</td><td>{item.role}</td>
                  <td><span className={statusClass(item.enabled === false ? 'disabled' : 'active')}>{item.enabled === false ? 'DISABLED' : 'ACTIVE'}</span></td>
                  <td>{dateTime(item.createdAt)}</td>
                  <td className="actions">
                    <button className="btn btn-ghost" onClick={() => authService.userById(item.id).then(setSelected)}>View</button>
                    <button className="btn btn-muted" onClick={() => authService.toggleUserStatus(item.id).then(load)}>Toggle</button>
                    <button className="btn btn-danger" onClick={() => authService.deleteUser(item.id).then(load)}>Delete</button>
                  </td>
                </tr>
              )) : <tr><td colSpan="8" className="empty">No users found.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="pagination" style={{ border: 'none', background: 'transparent', margin: 0, padding: '1rem 0', borderTop: '1px solid var(--border)', borderRadius: 0 }}>
          <button className="btn btn-muted" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span style={{ minWidth: '100px', textAlign: 'center' }}>Page {page + 1}</span>
          <button className="btn btn-muted" onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </div>
      <div className="grid grid-2" style={{ marginTop: '2.5rem' }}>
        <form className="card form" onSubmit={submitAdmin}>
          <h3>Register Admin</h3>
          <div className="form-row"><div className="field"><label>Name</label><input value={adminForm.fullName} onChange={(e) => setAdminForm({ ...adminForm, fullName: e.target.value })} required /></div><div className="field"><label>Email</label><input type="email" value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} required /></div></div>
          <div className="form-row"><div className="field"><label>Mobile</label><input value={adminForm.mobileNumber} onChange={(e) => setAdminForm({ ...adminForm, mobileNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })} required /></div><div className="field"><label>Password</label><input type="password" value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} required /></div></div>
          <button className="btn">Create Admin</button>
        </form>
        <div className="card">
          <h3>User Details</h3>
          <pre>{selected ? JSON.stringify(selected, null, 2) : 'Select View on a user row.'}</pre>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
