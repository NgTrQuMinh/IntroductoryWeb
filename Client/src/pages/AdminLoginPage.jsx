import { Link } from 'react-router-dom';

import { APP_NAME } from '../config/env.js';

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-50 px-4 py-12">
      <section className="w-full max-w-md rounded-lg border border-line bg-surface p-6 shadow-md">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
          WBS 4.1 · Khu quản trị
        </p>
        <h1 className="mt-2 text-2xl">Đăng nhập quản trị</h1>
        <p className="mt-3 text-sm text-muted">
          Trang giữ chỗ cho form đăng nhập admin của {APP_NAME}. API{' '}
          <code>POST /api/auth/login</code> đã hoạt động từ Phase 3; giao diện sẽ được làm ở Phase
          5.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
        >
          ← Về trang chủ
        </Link>
      </section>
    </main>
  );
}
