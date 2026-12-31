export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
      signal: options.signal || AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error(
      'Cannot reach the server. Check your connection and try again.',
    );
  }
  if (response.status === 204) return null;
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      'The server returned an unexpected response. Please try again.',
    );
  }
  if (!response.ok) {
    const detail = result.error?.details
      ?.map((item) => `${item.field || 'Input'}: ${item.message}`)
      .join(' ');
    throw new Error(
      detail || result.error?.message || 'Request failed. Please try again.',
    );
  }
  return result;
}
export const api = {
  list: (params, signal) =>
    request(`/tasks?${new URLSearchParams(params)}`, { signal }),
  summary: (signal) => request('/tasks/summary', { signal }),
  create: (task) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(task) }),
  update: (id, task) =>
    request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(task) }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
};
