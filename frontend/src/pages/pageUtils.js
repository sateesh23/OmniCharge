export const listFrom = (payload) => payload?.content || (Array.isArray(payload) ? payload : []);

export const totalFrom = (payload, fallback = 0) => (
  payload?.totalElements ?? payload?.total ?? payload?.count ?? fallback
);

export const money = (value) => `INR ${Number(value || 0).toLocaleString('en-IN')}`;

export const dateTime = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  return d.toLocaleDateString('en-GB', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric' 
  }) + ', ' + d.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit', 
    hour12: true 
  });
};

export const statusClass = (value) => `status-badge status-${String(value || 'pending').toLowerCase()}`;

export const userIdOf = (user) => user?.userId ?? user?.id;

export const roleIsAdmin = (role) => role === 'ROLE_ADMIN' || role === 'ADMIN';

export const blankPage = { page: 0, size: 10, totalPages: 1, totalElements: 0 };

export const formatMobileWithCountryCode = (mobile) => {
  if (!mobile || mobile.length !== 10) {
    return `+91 ${mobile || ''}`;
  }
  return `+91 ${mobile.substring(0, 5)} ${mobile.substring(5)}`;
};
