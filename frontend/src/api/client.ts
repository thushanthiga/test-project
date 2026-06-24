const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
const INTERNAL_TOKEN = 'dev-local-token-123'; // Matches BASE_DIR/.env default

export const fetcher = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  
  const headers: Record<string, string> = {
    'X-LOCAL-TOKEN': INTERNAL_TOKEN,
    ...((options.headers as Record<string, string>) || {}),
  };

  // Only set Content-Type to application/json if not sending FormData
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `API error: ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
};

export const api = {
  get: (endpoint: string, options?: RequestInit) => fetcher(endpoint, { ...options, method: 'GET' }),
  post: (endpoint: string, data: any, options?: RequestInit) => 
    fetcher(endpoint, { ...options, method: 'POST', body: data instanceof FormData ? data : JSON.stringify(data) }),
  put: (endpoint: string, data: any, options?: RequestInit) => 
    fetcher(endpoint, { ...options, method: 'PUT', body: data instanceof FormData ? data : JSON.stringify(data) }),
  patch: (endpoint: string, data: any, options?: RequestInit) => 
    fetcher(endpoint, { ...options, method: 'PATCH', body: data instanceof FormData ? data : JSON.stringify(data) }),
  delete: (endpoint: string, options?: RequestInit) => fetcher(endpoint, { ...options, method: 'DELETE' }),
};
