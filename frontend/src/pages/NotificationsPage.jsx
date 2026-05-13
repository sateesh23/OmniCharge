import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import notificationService from '../services/notificationService';
import { clearAllNotifications, fetchUnreadCount, fetchUnreadNotifications, fetchUserNotifications, markNotificationRead } from '../redux/slices/notificationSlice';
import { dateTime, userIdOf } from './pageUtils';

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items, unreadCount, status } = useSelector((state) => state.notification);
  const [filter, setFilter] = useState('all');
  const [lookup, setLookup] = useState('');
  const [results, setResults] = useState(null);
  const uid = userIdOf(user);

  const load = () => {
    if (!uid) return;
    if (filter === 'unread') dispatch(fetchUnreadNotifications(uid));
    else dispatch(fetchUserNotifications(uid));
    dispatch(fetchUnreadCount(uid));
  };

  useEffect(load, [dispatch, uid, filter]);

  const runLookup = () => {
    const value = lookup.trim();
    if (!value) return;
    if (/^\d{10}$/.test(value)) notificationService.byMobile(value).then(setResults);
    else notificationService.byType(value.toUpperCase()).then(setResults);
  };

  return (
    <div className="page">
      <div className="section-title">
        <div>
          <h1>Notifications</h1>
          <p>{unreadCount} unread notifications.</p>
        </div>
        <div className="section-actions">
          <div className="segmented">
            <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
            <button className={filter === 'unread' ? 'active' : ''} onClick={() => setFilter('unread')}>Unread</button>
          </div>
          <button className="btn btn-danger btn-clear" onClick={() => dispatch(clearAllNotifications(uid)).then(load)}>Clear All</button>
        </div>
      </div>
      <div className="toolbar">
        <div className="search-row">
          <input className="input" placeholder="Lookup mobile or SMS/EMAIL/PUSH" value={lookup} onChange={(e) => setLookup(e.target.value)} />
          <button className="btn btn-primary btn-lookup" onClick={runLookup}>Lookup</button>
        </div>
      </div>
      {status === 'loading' && <div className="spinner" />}
      <div className="grid">
        {items.length ? items.map((item) => (
          <article className="card" key={item.id}>
            <div className="toolbar">
              <strong>{item.type || 'Notification'} - {dateTime(item.sentAt || item.createdAt)}</strong>
              <div className="actions">
                {!item.readStatus && <button className="btn btn-success" onClick={() => dispatch(markNotificationRead(item.id)).then(load)}>Mark Read</button>}
                <button className="btn btn-danger" onClick={() => notificationService.delete(item.id).then(load)}>Delete</button>
              </div>
            </div>
            <p>{item.message}</p>
          </article>
        )) : <div className="card empty">No notifications found.</div>}
      </div>
      {results && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h3>Lookup results</h3>
          <pre>{JSON.stringify(results, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
