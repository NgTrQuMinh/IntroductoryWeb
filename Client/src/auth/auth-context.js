import { createContext, useContext } from 'react';

/**
 * Ngữ cảnh phiên đăng nhập admin (WBS 4.6).
 * Tách khỏi component để `useAuth` không bị cảnh báo react-refresh.
 */
export const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được dùng bên trong <AuthProvider>.');
  }
  return context;
}
