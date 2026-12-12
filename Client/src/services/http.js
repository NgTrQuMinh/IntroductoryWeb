import axios from 'axios';

import { API_URL } from '../config/env.js';

const TOKEN_KEY = 'nhago.token';

/** Bắn ra khi token bị server từ chối (hết hạn/thu hồi) để AuthProvider đăng xuất. */
export const AUTH_UNAUTHORIZED_EVENT = 'nhago:unauthorized';

/**
 * Token đăng nhập admin được giữ trong localStorage để reload trang không mất phiên.
 * Đây là website giới thiệu công khai; khu admin chỉ có 1 tài khoản nên cách này đủ dùng.
 */
export const tokenStore = {
  get() {
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Trình duyệt chặn localStorage (chế độ riêng tư) — phiên chỉ sống trong tab hiện tại.
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      // bỏ qua
    }
  },
};

export const http = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/** Gắn token (nếu có) cho mọi request. */
http.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Đổi lỗi của axios thành `Error` tiếng Việt, giữ lại mã lỗi của API để giao diện xử lý.
 * Server luôn trả `{ success: false, error: { code, message, details } }` (xem WBS 3.5).
 */
http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0;
    const apiError = error.response?.data?.error;
    const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';

    // Token hết hạn/bị thu hồi ở bất kỳ API nào -> xoá phiên. Bỏ qua lỗi 401 của chính
    // request đăng nhập (sai mật khẩu là chuyện bình thường, không phải phiên hỏng).
    const isLoginRequest = String(error.config?.url || '').includes('/auth/login');
    if (status === 401 && !isLoginRequest) {
      tokenStore.clear();
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
    }

    let message = apiError?.message;
    if (!message) {
      if (timedOut) message = 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.';
      else if (!error.response) message = 'Không kết nối được máy chủ. Kiểm tra API đã chạy chưa.';
      else message = `Yêu cầu thất bại (mã ${status}).`;
    }

    const normalized = new Error(message);
    normalized.status = status;
    normalized.code = apiError?.code ?? (timedOut ? 'TIMEOUT' : 'NETWORK_ERROR');
    normalized.details = apiError?.details;
    normalized.requestId = error.response?.headers?.['x-request-id'];
    normalized.cause = error;
    return Promise.reject(normalized);
  },
);
