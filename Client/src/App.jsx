import { useEffect, useState } from 'react';
import { api } from './services/api.js';

const DB_LABEL = {
  connected: 'đã kết nối',
  connecting: 'đang kết nối',
  disconnecting: 'đang ngắt',
  disconnected: 'chưa cấu hình',
};

export default function App() {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState({ state: 'loading' });

  useEffect(() => {
    let cancelled = false;

    api
      .health()
      .then((data) => {
        if (!cancelled) setStatus({ state: 'ok', data });
      })
      .catch((error) => {
        if (!cancelled) setStatus({ state: 'error', message: error.message });
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = () => {
    setStatus({ state: 'loading' });
    setAttempt((value) => value + 1);
  };

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">WBS 2.2 · Khung dự án</p>
        <h1>Cà phê Nhà Gỗ</h1>
        <p className="lede">
          Website đang được dựng khung. Giao diện thật sẽ làm ở Phase 4 theo wireframe đã duyệt
          trong <code>docs/Thiết kế/</code>.
        </p>
      </header>

      <section className="card" aria-live="polite">
        <h2>Kiểm tra hệ thống</h2>

        {status.state === 'loading' && <p className="muted">Đang gọi GET /api/health…</p>}

        {status.state === 'ok' && (
          <ul className="facts">
            <li>
              <span>API</span>
              <strong className="ok">{status.data.status}</strong>
            </li>
            <li>
              <span>Phiên bản</span>
              <strong>{status.data.version}</strong>
            </li>
            <li>
              <span>Môi trường</span>
              <strong>{status.data.env}</strong>
            </li>
            <li>
              <span>MongoDB</span>
              <strong className={status.data.db === 'connected' ? 'ok' : 'warn'}>
                {status.data.db} ({DB_LABEL[status.data.db] || 'không rõ'})
              </strong>
            </li>
            <li>
              <span>Uptime</span>
              <strong>{status.data.uptime}s</strong>
            </li>
          </ul>
        )}

        {status.state === 'error' && (
          <p className="error">
            Không gọi được API: {status.message}
            <br />
            <small>Kiểm tra server đã chạy ở cổng 5000 chưa.</small>
          </p>
        )}

        <button type="button" className="btn" onClick={retry} disabled={status.state === 'loading'}>
          Kiểm tra lại
        </button>
      </section>

      <footer className="foot">
        <p>Bước tiếp theo: Phase 3 — model &amp; API (items, categories, auth…)</p>
      </footer>
    </main>
  );
}
