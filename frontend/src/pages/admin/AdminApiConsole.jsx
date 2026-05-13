import { useMemo, useState } from 'react';
import api, { getStoredUser, setAuthStorage } from '../../services/api';

const adminCredentials = {
  fullName: 'Admin User',
  email: 'admin@omnicharge.com',
  password: 'admin123',
  mobileNumber: '9000000001',
};

const sampleUser = {
  fullName: 'Demo User',
  email: 'demo.user@omnicharge.com',
  password: 'user123',
  mobileNumber: '9000000002',
};

const sampleOperator = { name: 'Airtel', code: 'AIR' };
const samplePlan = {
  planName: 'Unlimited 28 Days',
  price: 299,
  validityDays: 28,
  description: 'Unlimited calls, 1.5GB/day data, 100 SMS/day',
};

const endpointGroups = [
  {
    title: 'Auth & Users',
    endpoints: [
      ['POST', '/api/auth/register', 'Register user', { body: sampleUser }],
      ['POST', '/api/auth/register-first-admin', 'Create first admin', { body: adminCredentials }],
      ['POST', '/api/auth/register-admin', 'Create another admin', { body: { ...adminCredentials, email: 'admin2@omnicharge.com', mobileNumber: '9000000003' } }],
      ['POST', '/api/auth/login', 'Login', { body: { email: adminCredentials.email, password: adminCredentials.password } }],
      ['POST', '/api/auth/google-login', 'Google login', { body: { email: 'google.user@gmail.com', name: 'Google User' } }],
      ['POST', '/api/auth/oauth2/google-login', 'OAuth2 Google login', { body: { email: 'oauth.user@gmail.com', name: 'OAuth User' } }],
      ['POST', '/api/auth/verify-otp', 'Verify registration OTP', { body: { email: sampleUser.email, otp: '123456' } }],
      ['POST', '/api/auth/resend-otp', 'Resend registration OTP', { body: { email: sampleUser.email } }],
      ['POST', '/api/auth/otp/send', 'Send login OTP', { body: { mobileNumber: sampleUser.mobileNumber } }],
      ['POST', '/api/auth/otp/verify', 'Verify login OTP', { body: { mobileNumber: sampleUser.mobileNumber, otp: '123456' } }],
      ['GET', '/api/auth/profile', 'Own profile'],
      ['PUT', '/api/auth/update-profile', 'Update profile', { body: { fullName: 'Admin User', mobileNumber: adminCredentials.mobileNumber } }],
      ['POST', '/api/auth/forgot-password', 'Forgot password', { body: { email: sampleUser.email } }],
      ['POST', '/api/auth/reset-password', 'Reset password', { body: { email: sampleUser.email, newPassword: 'user123', confirmPassword: 'user123' } }],
      ['PUT', '/api/auth/update-password', 'Update password', { body: { currentPassword: 'admin123', newPassword: 'admin123' } }],
      ['GET', '/api/auth/users', 'List users', { params: { page: 0, size: 10, sortBy: 'id', dir: 'asc' } }],
      ['GET', '/api/auth/users/{id}', 'Get user by ID', { path: { id: '1' } }],
      ['DELETE', '/api/auth/users/{id}', 'Delete user', { path: { id: '2' }, dangerous: true }],
      ['PUT', '/api/auth/users/{id}/toggle-status', 'Toggle user status', { path: { id: '2' } }],
      ['GET', '/api/auth/users/count', 'User count'],
      ['GET', '/api/auth/users/search', 'Search users', { params: { email: 'admin', page: 0, size: 10, sortBy: 'id', dir: 'asc' } }],
    ],
  },
  {
    title: 'Operators & Plans',
    endpoints: [
      ['GET', '/api/operators', 'List operators', { params: { page: 0, size: 10, sortBy: 'id', dir: 'asc' } }],
      ['GET', '/api/operators/{id}', 'Get operator by ID', { path: { id: '1' } }],
      ['GET', '/api/operators/{id}/plans', 'Operator plans', { path: { id: '1' }, params: { page: 0, size: 10 } }],
      ['GET', '/api/operators/plans/{planId}', 'Get plan by ID', { path: { planId: '1' } }],
      ['GET', '/api/operators/plans', 'All plans', { params: { page: 0, size: 10, sortBy: 'id', dir: 'asc' } }],
      ['POST', '/api/operators/add', 'Add operator', { body: sampleOperator }],
      ['POST', '/api/operators/{id}/plans/add', 'Add plan', { path: { id: '1' }, body: samplePlan }],
      ['PUT', '/api/operators/{id}/update', 'Update operator', { path: { id: '1' }, body: { name: 'Airtel India', code: 'AIR' } }],
      ['PUT', '/api/operators/plans/{planId}/update', 'Update plan', { path: { planId: '1' }, body: { ...samplePlan, price: 349 } }],
      ['PUT', '/api/operators/{id}/activate', 'Activate operator', { path: { id: '1' } }],
      ['DELETE', '/api/operators/{id}/deactivate', 'Deactivate operator', { path: { id: '1' }, dangerous: true }],
      ['DELETE', '/api/operators/{id}/delete', 'Delete operator', { path: { id: '1' }, dangerous: true }],
      ['DELETE', '/api/operators/plans/{planId}/delete', 'Delete plan', { path: { planId: '1' }, dangerous: true }],
      ['GET', '/api/operators/search', 'Search operators', { params: { name: 'air', page: 0, size: 10 } }],
      ['GET', '/api/operators/count', 'Operator count'],
    ],
  },
  {
    title: 'Recharges',
    endpoints: [
      ['POST', '/api/recharges/initiate', 'Initiate recharge', { body: { userId: 1, mobileNumber: adminCredentials.mobileNumber, planId: 1, paymentMethod: 'UPI' } }],
      ['GET', '/api/recharges/{id}', 'Get recharge by ID', { path: { id: '1' } }],
      ['GET', '/api/recharges/user/{userId}', 'User recharges', { path: { userId: '1' }, params: { page: 0, size: 10, sortBy: 'rechargeDate', dir: 'desc' } }],
      ['GET', '/api/recharges/mobile/{mobile}', 'Mobile recharges', { path: { mobile: adminCredentials.mobileNumber }, params: { page: 0, size: 10 } }],
      ['PUT', '/api/recharges/{id}/cancel', 'Cancel recharge', { path: { id: '1' } }],
      ['PUT', '/api/recharges/{id}/status', 'Update recharge status', { path: { id: '1' }, params: { status: 'SUCCESS' } }],
      ['GET', '/api/recharges/status/{status}', 'Recharges by status', { path: { status: 'SUCCESS' }, params: { page: 0, size: 10, sortBy: 'rechargeDate', dir: 'desc' } }],
      ['GET', '/api/recharges/operator/{operatorName}', 'Recharges by operator', { path: { operatorName: 'Airtel' }, params: { page: 0, size: 10 } }],
      ['GET', '/api/recharges/recent', 'Recent recharges'],
      ['GET', '/api/recharges', 'All recharges', { params: { page: 0, size: 10, sortBy: 'rechargeDate', dir: 'desc' } }],
      ['DELETE', '/api/recharges/{id}', 'Delete recharge', { path: { id: '1' }, dangerous: true }],
      ['GET', '/api/recharges/count', 'Recharge count'],
      ['GET', '/api/recharges/revenue', 'Recharge revenue'],
    ],
  },
  {
    title: 'Payments',
    endpoints: [
      ['POST', '/api/payments/initiate', 'Initiate payment', { body: { userId: 1, rechargeId: 1, amount: 299, mobileNumber: adminCredentials.mobileNumber, paymentMethod: 'UPI', email: adminCredentials.email } }],
      ['POST', '/api/payments/verify-otp', 'Verify payment OTP', { body: { paymentId: 1, otp: '123456' } }],
      ['GET', '/api/payments/{id}', 'Get payment by ID', { path: { id: '1' } }],
      ['GET', '/api/payments/user/{userId}', 'User payments', { path: { userId: '1' }, params: { page: 0, size: 10, sortBy: 'createdAt', dir: 'desc' } }],
      ['GET', '/api/payments/transaction/{txnId}', 'Payment by transaction', { path: { txnId: 'TXN123456789012' } }],
      ['GET', '/api/payments/recharge/{rechargeId}', 'Payment by recharge', { path: { rechargeId: '1' } }],
      ['GET', '/api/payments/status/{status}', 'Payments by status', { path: { status: 'SUCCESS' }, params: { page: 0, size: 10 } }],
      ['GET', '/api/payments/method/{method}', 'Payments by method', { path: { method: 'UPI' }, params: { page: 0, size: 10 } }],
      ['GET', '/api/payments', 'All payments', { params: { page: 0, size: 10, sortBy: 'createdAt', dir: 'desc' } }],
      ['DELETE', '/api/payments/{id}', 'Delete payment', { path: { id: '1' }, dangerous: true }],
      ['GET', '/api/payments/count', 'Payment count'],
      ['GET', '/api/payments/revenue', 'Payment revenue'],
    ],
  },
  {
    title: 'Notifications',
    endpoints: [
      ['POST', '/api/notifications/send', 'Send notification', { body: { userId: 1, mobileNumber: adminCredentials.mobileNumber, message: 'OmniCharge test notification', type: 'EMAIL' } }],
      ['GET', '/api/notifications/{id}', 'Get notification by ID', { path: { id: '1' } }],
      ['GET', '/api/notifications/user/{userId}', 'User notifications', { path: { userId: '1' } }],
      ['GET', '/api/notifications/mobile/{mobile}', 'Mobile notifications', { path: { mobile: adminCredentials.mobileNumber } }],
      ['GET', '/api/notifications/type/{type}', 'Notifications by type', { path: { type: 'EMAIL' } }],
      ['GET', '/api/notifications/unread/user/{userId}', 'Unread user notifications', { path: { userId: '1' } }],
      ['GET', '/api/notifications/unread/count/{userId}', 'Unread count', { path: { userId: '1' } }],
      ['PUT', '/api/notifications/{id}/mark-read', 'Mark notification read', { path: { id: '1' } }],
      ['DELETE', '/api/notifications/{id}', 'Delete notification', { path: { id: '1' }, dangerous: true }],
      ['DELETE', '/api/notifications/user/{userId}/clear', 'Clear user notifications', { path: { userId: '1' }, dangerous: true }],
      ['GET', '/api/notifications', 'All notifications'],
      ['GET', '/api/notifications/count', 'Notification count'],
    ],
  },
];

const parseJson = (value, fallback) => {
  if (!value || !value.trim()) return fallback;
  return JSON.parse(value);
};

const fillPath = (path, values = {}) => path.replace(/\{([^}]+)\}/g, (_, key) => encodeURIComponent(values[key] || ''));

const unwrapBody = (body) => {
  if (body && typeof body === 'object' && 'data' in body) return body.data;
  return body;
};

const EndpointCard = ({ endpoint, values, onChange, onRun, running }) => {
  const [method, path, label, config = {}] = endpoint;
  const pathKeys = Array.from(path.matchAll(/\{([^}]+)\}/g)).map((match) => match[1]);
  const key = `${method}:${path}`;

  return (
    <div className="api-endpoint">
      <div className="api-endpoint-head">
        <span className={`method-pill method-${method.toLowerCase()}`}>{method}</span>
        <strong>{label}</strong>
      </div>
      <code>{path}</code>
      {pathKeys.length > 0 && (
        <div className="form-row">
          {pathKeys.map((name) => (
            <div className="field" key={name}>
              <label>{name}</label>
              <input value={values.path?.[name] || config.path?.[name] || ''} onChange={(event) => onChange(key, 'path', { ...values.path, [name]: event.target.value })} />
            </div>
          ))}
        </div>
      )}
      {config.params && (
        <div className="field">
          <label>Query Params JSON</label>
          <textarea value={values.params ?? JSON.stringify(config.params, null, 2)} onChange={(event) => onChange(key, 'params', event.target.value)} />
        </div>
      )}
      {config.body && (
        <div className="field">
          <label>Request Body JSON</label>
          <textarea value={values.body ?? JSON.stringify(config.body, null, 2)} onChange={(event) => onChange(key, 'body', event.target.value)} />
        </div>
      )}
      <button className={config.dangerous ? 'btn btn-danger' : 'btn'} disabled={running} onClick={() => onRun(endpoint)}>
        {running ? 'Running...' : `Run ${method}`}
      </button>
    </div>
  );
};

const AdminApiConsole = () => {
  const [inputs, setInputs] = useState({});
  const [result, setResult] = useState(null);
  const [runningKey, setRunningKey] = useState('');
  const [filter, setFilter] = useState('');
  const currentUser = getStoredUser();
  const totalEndpoints = endpointGroups.reduce((sum, group) => sum + group.endpoints.length, 0);

  const filteredGroups = useMemo(() => endpointGroups.map((group) => ({
    ...group,
    endpoints: group.endpoints.filter(([method, path, label]) => (
      `${method} ${path} ${label} ${group.title}`.toLowerCase().includes(filter.toLowerCase())
    )),
  })).filter((group) => group.endpoints.length), [filter]);

  const updateInput = (key, field, value) => {
    setInputs((current) => ({ ...current, [key]: { ...current[key], [field]: value } }));
  };

  const runEndpoint = async (endpoint) => {
    const [method, path, label, config = {}] = endpoint;
    const key = `${method}:${path}`;
    const values = inputs[key] || {};

    if (config.dangerous && !window.confirm(`Run destructive action: ${label}?`)) return;

    try {
      setRunningKey(key);
      setResult(null);
      const url = fillPath(path, { ...config.path, ...values.path });
      const response = await api.request({
        method,
        url,
        params: parseJson(values.params, config.params),
        data: parseJson(values.body, config.body),
      });
      const data = unwrapBody(response.data);
      if (url.includes('/api/auth/login') || url.includes('/api/auth/register-first-admin')) {
        setAuthStorage(data);
      }
      setResult({ ok: true, label, method, url, data });
    } catch (error) {
      setResult({
        ok: false,
        label,
        method,
        url: path,
        status: error?.response?.status,
        data: error?.response?.data || error.message,
      });
    } finally {
      setRunningKey('');
    }
  };

  const bootstrapAdmin = () => runEndpoint(['POST', '/api/auth/register-first-admin', 'Create first admin', { body: adminCredentials }]);
  const loginAdmin = () => runEndpoint(['POST', '/api/auth/login', 'Login admin', { body: { email: adminCredentials.email, password: adminCredentials.password } }]);

  return (
    <div className="page api-console">
      <div className="section-title">
        <div>
          <h1>Admin API Console</h1>
          <p>{totalEndpoints} real backend actions with runnable buttons, request bodies, path values, and query params.</p>
        </div>
        <input className="input" placeholder="Filter endpoints" value={filter} onChange={(event) => setFilter(event.target.value)} />
      </div>

      <div className="grid grid-2">
        <div className="card admin-credential-card">
          <h3>Admin Credentials</h3>
          <p><strong>Email:</strong> {adminCredentials.email}</p>
          <p><strong>Password:</strong> {adminCredentials.password}</p>
          <p><strong>Mobile:</strong> {adminCredentials.mobileNumber}</p>
          <div className="actions">
            <button className="btn" onClick={bootstrapAdmin}>Create First Admin</button>
            <button className="btn btn-ghost" onClick={loginAdmin}>Test Login</button>
          </div>
          <p className="field-hint">First admin works only when no admin exists. After that, use Users to create more admins.</p>
        </div>
        <div className="card">
          <h3>Current Session</h3>
          <pre>{JSON.stringify(currentUser || { status: 'Not signed in' }, null, 2)}</pre>
        </div>
      </div>

      {result && (
        <div className={result.ok ? 'alert success-alert api-result' : 'alert api-result'}>
          <strong>{result.ok ? 'Success' : `Failed${result.status ? ` (${result.status})` : ''}`}</strong>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}

      {filteredGroups.map((group) => (
        <section className="api-group" key={group.title}>
          <div className="section-title">
            <div><h2>{group.title}</h2><p>{group.endpoints.length} actions</p></div>
          </div>
          <div className="api-grid">
            {group.endpoints.map((endpoint) => {
              const key = `${endpoint[0]}:${endpoint[1]}`;
              return (
                <EndpointCard
                  key={key}
                  endpoint={endpoint}
                  values={inputs[key] || {}}
                  onChange={updateInput}
                  onRun={runEndpoint}
                  running={runningKey === key}
                />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};

export default AdminApiConsole;
