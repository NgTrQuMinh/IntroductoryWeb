import { http } from './http.js';

/**
 * Server trả `{ success: true, data: ... }` (WBS 0.2 mục 8) — lớp này bóc `data`
 * để component chỉ làm việc với dữ liệu thật.
 */
function unwrap(response) {
  return response.data?.data ?? response.data;
}

export const api = {
  /** GET /api/health — dùng cho trang chủ kiểm tra kết nối (có thể truyền AbortSignal). */
  health: async (signal) => unwrap(await http.get('/health', { signal })),

  /** GET /api/categories — danh sách nhóm món đang hiển thị. */
  listCategories: async () => unwrap(await http.get('/categories')),

  /** GET /api/items?category=&q=&page=&limit= */
  listItems: async (params) => unwrap(await http.get('/items', { params })),

  /** POST /api/contact — gửi tin nhắn từ form liên hệ (API làm ở WBS 5.1). */
  sendContact: async (payload) => unwrap(await http.post('/contact', payload)),

  /** POST /api/auth/login */
  login: async (credentials) => unwrap(await http.post('/auth/login', credentials)),

  /** GET /api/auth/me — cần token. */
  me: async () => unwrap(await http.get('/auth/me')),
};
