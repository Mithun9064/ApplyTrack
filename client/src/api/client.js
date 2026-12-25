export class ApiError extends Error {
  constructor(message, details = [], status = 0) {
    super(message);
    this.name = 'ApiError';
    this.details = details;
    this.status = status;
  }
}

async function request(path, options = {}) {
  const config = {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  };

  let response;

  try {
    response = await fetch(`/api${path}`, config);
  } catch {
    throw new ApiError(
      'Cannot reach the server. Check that the API is running and try again.',
      [],
      0
    );
  }

  if (response.status === 204) return null;

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // A non-JSON response will be handled below using the status code.
  }

  if (!response.ok) {
    const error = payload?.error;
    throw new ApiError(
      error?.message || `Request failed with status ${response.status}.`,
      error?.details || [],
      response.status
    );
  }

  return payload;
}

export const api = {
  getApplications(filters) {
    const query = new URLSearchParams();

    if (filters.search?.trim()) query.set('search', filters.search.trim());
    if (filters.status && filters.status !== 'all') query.set('status', filters.status);
    if (filters.workMode && filters.workMode !== 'all') query.set('workMode', filters.workMode);
    if (filters.sort && filters.sort !== 'newest') query.set('sort', filters.sort);

    const queryString = query.toString();
    return request(`/applications${queryString ? `?${queryString}` : ''}`);
  },

  getStats() {
    return request('/applications/stats');
  },

  createApplication(application) {
    return request('/applications', {
      method: 'POST',
      body: JSON.stringify(application),
    });
  },

  updateApplication(id, application) {
    return request(`/applications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(application),
    });
  },

  setFollowUpCompleted(id, completed) {
    return request(`/applications/${id}/follow-up`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    });
  },

  deleteApplication(id) {
    return request(`/applications/${id}`, { method: 'DELETE' });
  },
};
