import { useEffect, useState } from 'react';
import operatorService from '../../services/operatorService';
import { listFrom, statusClass } from '../pageUtils';

const empty = { name: '', code: '' };

const AdminOperators = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [count, setCount] = useState(0);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    const call = search ? operatorService.search({ name: search, page: 0, size: 20 }) : operatorService.list({ page: 0, size: 50, sortBy: 'id', dir: 'asc' });
    call.then((payload) => setItems(listFrom(payload))).catch((err) => setError(err.message));
    operatorService.count().then((value) => setCount(value?.count ?? value ?? 0)).catch(() => {});
  };
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = (event) => {
    event.preventDefault();
    const call = editing ? operatorService.update(editing.id, form) : operatorService.add(form);
    call.then(() => { setForm(empty); setEditing(null); load(); }).catch((err) => setError(err.message));
  };

  return (
    <div className="page">
      <div className="section-title"><div><h1>Operators</h1><p>{count} operators. Add, edit, activate, deactivate, delete, and inspect plans.</p></div></div>
      {error && <div className="alert">{error}</div>}
      <div className="toolbar"><input className="input" placeholder="Search operator" value={search} onChange={(e) => setSearch(e.target.value)} /><button className="btn btn-ghost" onClick={load}>Search</button></div>
      <form className="card form" onSubmit={save}>
        <h3>{editing ? 'Edit Operator' : 'Add Operator'}</h3>
        <div className="form-row"><div className="field"><label>Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div><div className="field"><label>Code</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required /></div></div>
        <div className="actions"><button className="btn">{editing ? 'Save Changes' : 'Add Operator'}</button>{editing && <button type="button" className="btn btn-muted" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}</div>
      </form>
      <div className="card table-wrap" style={{ marginTop: '1rem' }}>
        <table className="table">
          <thead><tr><th>ID</th><th>Name</th><th>Code</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}><td>#{item.id}</td><td>{item.name}</td><td>{item.code}</td><td><span className={statusClass(item.active ? 'active' : 'disabled')}>{item.active ? 'ACTIVE' : 'INACTIVE'}</span></td>
                <td className="actions">
                  <button className="btn btn-ghost" onClick={() => operatorService.byId(item.id).then(setDetails)}>View</button>
                  <button className="btn btn-muted" onClick={() => { setEditing(item); setForm({ name: item.name, code: item.code }); }}>Edit</button>
                  <button className="btn btn-muted" onClick={() => operatorService.activate(item.id).then(load)}>Activate</button>
                  <button className="btn btn-danger" onClick={() => operatorService.deactivate(item.id).then(load)}>Deactivate</button>
                  <button className="btn btn-danger" onClick={() => operatorService.delete(item.id).then(load)}>Delete</button>
                </td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {details && <div className="card" style={{ marginTop: '1rem' }}><h3>Operator Detail</h3><pre>{JSON.stringify(details, null, 2)}</pre></div>}
    </div>
  );
};

export default AdminOperators;
