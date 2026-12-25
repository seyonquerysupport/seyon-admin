const BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const { headers, ...rest } = options;
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...headers },
    ...rest,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Something went wrong. Please try again.');
    err.status = res.status;
    err.errors = data.errors;
    throw err;
  }
  return data;
}

export const adminApi = {
  me: () => request('/api/admin/me'),
  login: (username, password) =>
    request('/api/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  logout: () => request('/api/admin/logout', { method: 'POST' }),
  listEnquiries: () => request('/api/admin/enquiries'),
  updateEnquiry: (id, payload) =>
    request(`/api/admin/enquiries/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
};