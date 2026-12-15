const TOKEN_KEY = 'skillbridge_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/api/auth/me'),
  updateProfile: (body) => request('/api/profile', { method: 'PUT', body: JSON.stringify(body) }),
  deleteProfile: () => request('/api/profile', { method: 'DELETE' }),
  getStudents: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.skill) qs.set('skill', params.skill);
    if (params.proficiency) qs.set('proficiency', params.proficiency);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/api/students${suffix}`);
  },
  getMatches: () => request('/api/matches'),
  getRequests: () => request('/api/requests'),
  sendRequest: (body) => request('/api/requests', { method: 'POST', body: JSON.stringify(body) }),
  updateRequestStatus: (id, status) =>
    request(`/api/requests/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  getAdminOverview: () => request('/api/admin/overview'),
  deleteUserByAdmin: (id) => request(`/api/admin/users/${id}`, { method: 'DELETE' }),
  getHealth: () => request('/api/health'),
};
