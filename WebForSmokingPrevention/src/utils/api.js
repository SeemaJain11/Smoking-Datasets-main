const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const AUTH_STORAGE_KEY = 'smoking_auth';

export const getApiBaseUrl = () => API_BASE_URL;

export const getStoredAuth = () => {
  try {
    const rawValue = localStorage.getItem(AUTH_STORAGE_KEY);
    return rawValue ? JSON.parse(rawValue) : { token: null, user: null };
  } catch {
    return { token: null, user: null };
  }
};

export const setStoredAuth = (authData) => {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
};

export const clearStoredAuth = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const getAuthToken = () => getStoredAuth().token;

export const getAuthHeaders = () => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const apiUrl = (endpoint) => `${API_BASE_URL}${endpoint}`;

export const apiFetch = async (endpoint, options = {}) => {
  const {
    auth = false,
    headers = {},
    body,
    ...restOptions
  } = options;

  const requestHeaders = {
    ...headers,
    ...(auth ? getAuthHeaders() : {})
  };

  if (body && !(body instanceof FormData) && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  const response = await fetch(apiUrl(endpoint), {
    ...restOptions,
    headers: requestHeaders,
    body,
    credentials: 'include'
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.error || data.message || 'Request failed');
  }

  return data;
};
