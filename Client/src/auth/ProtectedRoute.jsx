import { Navigate, Outlet, useLocation } from 'react-router-dom';

import BrandLogo from '../components/BrandLogo.jsx';
import { useAuth } from './auth-context.js';

function GateScreen({ title, message, busy = false, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-900 px-4 py-10">
      <section
        role={busy ? 'status' : 'alert'}
        aria-live={busy ? 'polite' : 'assertive'}
        className="w-full max-w-md rounded-lg border border-brand-700/40 bg-surface p-6 text-center shadow-lg sm:p-8"
      >
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <h1 className="mt-5 text-xl">{title}</h1>
        <p className="mt-2 text-sm text-muted">{message}</p>
        {busy && (
          <span
            aria-hidden="true"
            className="mx-auto mt-5 block h-6 w-6 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600"
          />
        )}
        {children}
      </section>
    </main>
  );
}

/**
 * Chặn toàn bộ `/admin/*` (WBS 4.6):
 *   đang kiểm tra token -> màn chờ; lỗi mạng -> thử lại; chưa đăng nhập -> `/admin/login`.
 * Đường dẫn đang vào được gửi kèm `state.from` để quay lại sau khi đăng nhập.
 */
export default function ProtectedRoute() {
  const { status, error, retry, logout } = useAuth();
  const location = useLocation();

  if (status === 'checking') {
    return (
      <GateScreen
        busy
        title="Đang kiểm tra phiên đăng nhập…"
        message="Chờ một chút để xác nhận tài khoản quản trị."
      />
    );
  }

  if (status === 'error') {
    return (
      <GateScreen title="Chưa kiểm tra được phiên đăng nhập" message={error}>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            className="inline-flex min-h-11 items-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Thử lại
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
          >
            Đăng xuất
          </button>
        </div>
      </GateScreen>
    );
  }

  if (status === 'anonymous') {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: `${location.pathname}${location.search}${location.hash}` }}
      />
    );
  }

  return <Outlet />;
}
