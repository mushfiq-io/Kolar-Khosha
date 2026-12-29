export class ApiClientError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function api(path, options = {}) {
  const { body, ...rest } = options;
  const isFormData = body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    credentials: 'include',
    headers: isFormData ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    ...rest,
  });
  let data = {};
  try { data = await res.json(); } catch { /* non-JSON response */ }
  if (!res.ok) {
    throw new ApiClientError(res.status, data.error || `Request failed (${res.status})`, data.details);
  }
  return data;
}
