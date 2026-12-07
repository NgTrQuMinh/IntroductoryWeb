/**
 * Lớp gọi API dùng chung.
 * Phase 2 dùng fetch thuần; Phase 4 (việc 4.1) sẽ thay bằng axios nếu cần interceptor.
 */
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const message = body?.error?.message || `Lỗi ${res.status}`;
    const error = new Error(message);
    error.status = res.status;
    error.code = body?.error?.code;
    throw error;
  }

  return body?.data ?? body;
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  health: () => request('/health'),
};
