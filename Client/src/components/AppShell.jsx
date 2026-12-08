import { NavLink, Outlet } from 'react-router-dom';

import { APP_NAME } from '../config/env.js';

const NAV_ITEMS = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/gioi-thieu', label: 'Giới thiệu' },
  { to: '/menu', label: 'Menu' },
  { to: '/lien-he', label: 'Liên hệ' },
];

function navClass({ isActive }) {
  const base = 'rounded-pill px-3 py-2 text-sm font-medium transition-colors';
  return isActive
    ? `${base} bg-brand-50 text-brand-700`
    : `${base} text-muted hover:bg-neutral-100 hover:text-ink`;
}

/**
 * Khung trang công khai: header + nội dung + footer.
 * Đây là bản tối giản của WBS 4.1; header/footer đầy đủ (logo, menu mobile, CTA)
 * sẽ được hoàn thiện ở việc 4.2.
 */
export default function AppShell() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#noi-dung"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:shadow-md"
      >
        Bỏ qua điều hướng
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <NavLink to="/" className="font-heading text-lg font-semibold text-ink">
            {APP_NAME}
          </NavLink>

          <nav aria-label="Điều hướng chính" className="flex items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="noi-dung" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {APP_NAME}. Giữ mọi quyền.</p>
          <p>Khung giao diện WBS 4.1 — nội dung hoàn chỉnh ở các việc 4.2–4.7.</p>
        </div>
      </footer>
    </div>
  );
}
