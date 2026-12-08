import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { API_URL, IS_DEV } from '../config/env.js';
import { SITE } from '../config/site.js';
import { api } from '../services/api.js';
import { ArrowUpRightIcon, ClockIcon, MapPinIcon, PhoneIcon } from '../components/icons.jsx';

const DB_LABEL = {
  connected: 'đã kết nối',
  connecting: 'đang kết nối',
  disconnecting: 'đang ngắt',
  disconnected: 'chưa cấu hình',
};

const ENV_LABEL = {
  development: 'phát triển',
  production: 'vận hành',
  test: 'kiểm thử',
};

function StatusRow({ label, children }) {
  return (
    <li className="flex items-center justify-between gap-4 border-b border-line py-2.5 text-sm last:border-b-0">
      <span className="text-muted">{label}</span>
      <strong className="text-right font-semibold">{children}</strong>
    </li>
  );
}

function HealthCard() {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState({ state: 'loading' });

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    api
      .health(controller.signal)
      .then((data) => {
        if (!cancelled) setStatus({ state: 'ok', data });
      })
      .catch((error) => {
        if (cancelled || error.code === 'ERR_CANCELED') return;
        setStatus({ state: 'error', message: error.message, requestId: error.requestId });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [attempt]);

  const retry = () => {
    setStatus({ state: 'loading' });
    setAttempt((value) => value + 1);
  };

  return (
    <article className="rounded-lg border border-line bg-surface p-6 shadow-sm">
      <h2 className="text-xl">Kiểm tra hệ thống</h2>
      <p className="mt-2 text-sm text-muted">
        Chỉ hiện ở môi trường phát triển: gọi{' '}
        <code className="rounded bg-brand-50 px-1.5 py-0.5">GET /api/health</code> qua axios để xác
        nhận web — API — MongoDB thông nhau.
      </p>

      <div className="mt-5" aria-live="polite">
        {status.state === 'loading' && <p className="text-sm text-muted">Đang kiểm tra…</p>}

        {status.state === 'ok' && (
          <ul>
            <StatusRow label="API">
              <span className="text-success">{status.data.status}</span>
            </StatusRow>
            <StatusRow label="Phiên bản">{status.data.version}</StatusRow>
            <StatusRow label="Môi trường">
              {ENV_LABEL[status.data.env] || status.data.env}
            </StatusRow>
            <StatusRow label="MongoDB">
              <span className={status.data.db === 'connected' ? 'text-success' : 'text-warning'}>
                {status.data.db} ({DB_LABEL[status.data.db] || 'không rõ'})
              </span>
            </StatusRow>
            <StatusRow label="Thời gian chạy">{status.data.uptime}s</StatusRow>
          </ul>
        )}

        {status.state === 'error' && (
          <div className="rounded-md bg-danger-bg p-3 text-sm text-danger">
            <p>{status.message}</p>
            {status.requestId && <p className="mt-1 text-xs">Mã yêu cầu: {status.requestId}</p>}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={retry}
        disabled={status.state === 'loading'}
        className="mt-5 min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-300 hover:text-brand-700 disabled:cursor-default disabled:opacity-60"
      >
        Kiểm tra lại
      </button>

      <p className="mt-4 text-xs text-muted">
        API đang dùng: <code>{API_URL}</code>
      </p>
    </article>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="py-16 lg:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
          Cà phê Nhà Gỗ · Hà Nội
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl leading-tight lg:text-5xl">
          Cà phê Nhà Gỗ — chậm một chút, ở đây.
        </h1>
        <p className="mt-5 max-w-xl text-muted">
          Cà phê rang tại quán, bánh nướng mỗi sáng và một chỗ ngồi yên cho buổi sáng chậm. Xem menu
          trước, hoặc chỉ đường nếu bạn đang trên đường tới.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/menu"
            className="inline-flex min-h-12 items-center rounded-md bg-brand-600 px-5 font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Xem menu
          </Link>
          <a
            href={SITE.address.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-md border border-line bg-surface px-5 font-semibold text-ink transition-colors hover:border-brand-300 hover:text-brand-700"
          >
            Chỉ đường
            <ArrowUpRightIcon className="h-4 w-4" />
          </a>
        </div>
      </section>

      <section
        className={`grid gap-6 pb-16 ${IS_DEV ? 'md:grid-cols-2' : 'md:max-w-xl'}`}
        aria-label="Thông tin quán"
      >
        {IS_DEV && <HealthCard />}

        <article className="rounded-lg border border-line bg-brand-50 p-6">
          <h2 className="text-xl">Ghé quán</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <a
                href={SITE.address.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="text-ink hover:text-brand-700"
              >
                {SITE.address.text}
              </a>
            </li>
            <li className="flex gap-2.5">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <span>{SITE.openingHours}</span>
            </li>
            <li className="flex gap-2.5">
              <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <a href={SITE.phone.href} className="text-ink hover:text-brand-700">
                {SITE.phone.display}
              </a>
            </li>
          </ul>

          <Link
            to="/lien-he"
            className="mt-6 inline-flex min-h-11 items-center rounded-md border border-brand-300 bg-surface px-4 text-sm font-semibold text-brand-700 hover:border-brand-600"
          >
            Xem liên hệ &amp; bản đồ
          </Link>
        </article>
      </section>
    </div>
  );
}
