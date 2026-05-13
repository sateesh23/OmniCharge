import { useEffect, useState } from 'react';
import operatorService from '../../services/operatorService';
import { listFrom, money } from '../pageUtils';

const empty = { planName: '', price: '', validityDays: '', description: '' };

const AdminPlans = () => {
  const [operators, setOperators] = useState([]);
  const [operatorId, setOperatorId] = useState('');
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    operatorService.list({ page: 0, size: 100 }).then((payload) => {
      const items = listFrom(payload);
      setOperators(items);
      if (items[0]) setOperatorId(String(items[0].id));
    }).catch((err) => setError(err.message));
  }, []);

  const loadPlans = () => {
    if (!operatorId) return;
    operatorService.plansByOperator(operatorId, { page: 0, size: 100 }).then((payload) => setPlans(listFrom(payload))).catch((err) => setError(err.message));
  };
  useEffect(loadPlans, [operatorId]);

  const save = (event) => {
    event.preventDefault();
    const body = { ...form, price: Number(form.price), validityDays: Number(form.validityDays) };
    const call = editing ? operatorService.updatePlan(editing.id, body) : operatorService.addPlan(operatorId, body);
    call.then(() => { setForm(empty); setEditing(null); loadPlans(); }).catch((err) => setError(err.message));
  };

  return (
    <div className="page">
      <div className="section-title"><div><h1>Plans</h1><p>Manage operator plans, prices, validity, and plan details.</p></div></div>
      {error && <div className="alert">{error}</div>}
      <div className="toolbar">
        <select className="input" value={operatorId} onChange={(e) => setOperatorId(e.target.value)}>{operators.map((op) => <option key={op.id} value={op.id}>{op.name}</option>)}</select>
      </div>
      <form className="card form" onSubmit={save}>
        <h3>{editing ? 'Edit Plan' : 'Add Plan'}</h3>
        <div className="form-row"><div className="field"><label>Name</label><input value={form.planName} onChange={(e) => setForm({ ...form, planName: e.target.value })} required /></div><div className="field"><label>Price</label><input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></div></div>
        <div className="form-row"><div className="field"><label>Validity Days</label><input type="number" value={form.validityDays} onChange={(e) => setForm({ ...form, validityDays: e.target.value })} required /></div><div className="field"><label>Description</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></div></div>
        <div className="actions"><button className="btn">{editing ? 'Save Plan' : 'Add Plan'}</button>{editing && <button type="button" className="btn btn-muted" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}</div>
      </form>
      <div className="card table-wrap" style={{ marginTop: '2.5rem' }}>
        <table className="table">
          <thead><tr><th>ID</th><th>Operator</th><th>Name</th><th>Price</th><th>Validity</th><th>Description</th><th>Actions</th></tr></thead>
          <tbody>{plans.map((plan) => (
            <tr key={plan.id}><td>#{plan.id}</td><td>{plan.operatorName}</td><td>{plan.planName}</td><td>{money(plan.price)}</td><td>{plan.validityDays} days</td><td>{plan.description}</td><td className="actions"><button className="btn btn-muted" onClick={() => { setEditing(plan); setForm({ planName: plan.planName || '', price: plan.price || '', validityDays: plan.validityDays || '', description: plan.description || '' }); }}>Edit</button><button className="btn btn-danger" onClick={() => operatorService.deletePlan(plan.id).then(loadPlans)}>Delete</button></td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPlans;
