import { useCallback, useEffect, useMemo, useState } from 'react';

import { api } from '../services/api.js';
import MenuItemCard from './MenuItemCard.jsx';

/** Nhóm "Tất cả" không phải nhóm thật nên dùng khoá riêng. */
const ALL = 'all';

/** API trả `id` (toJSON) hoặc `_id`; slug là khoá ổn định nhất để nối nhóm với món. */
function keyOf(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value.slug || value.id || value._id || '';
}

function itemKey(item) {
  return item.id || item._id || item.slug || item.name;
}

/**
 * Dựng danh sách nhóm từ chính các món đang hiển thị, nên nhóm rỗng tự động
 * không xuất hiện (0.2 F03). Thứ tự nhóm theo `order` của `GET /api/categories`.
 */
function buildGroups(categories, items) {
  const names = new Map(categories.map((category) => [keyOf(category), category.name]));
  const positions = new Map(categories.map((category, index) => [keyOf(category), index]));
  const groups = new Map();

  items.forEach((item) => {
    const key = keyOf(item.category);
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        name: names.get(key) || item.category?.name || 'Món khác',
        items: [],
      });
    }
    groups.get(key).items.push(item);
  });

  return [...groups.values()].sort(
    (a, b) =>
      (positions.get(a.key) ?? categories.length) - (positions.get(b.key) ?? categories.length),
  );
}

function SkeletonRow() {
  return (
    <div className="flex gap-3 rounded-lg border border-line bg-surface p-3 sm:gap-4 sm:p-4">
      <div className="h-[72px] w-[72px] shrink-0 animate-pulse rounded-md bg-neutral-200 sm:h-24 sm:w-24" />
      <div className="flex-1 space-y-2 py-1">
        <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-200" />
        <div className="h-3 w-full animate-pulse rounded bg-neutral-200" />
        <div className="h-4 w-20 animate-pulse rounded bg-neutral-200" />
      </div>
    </div>
  );
}

/**
 * Bộ lọc nhóm: mobile là dải pill cuộn ngang dính dưới header, desktop là danh
 * sách dọc bên trái (wireframe 1.2 mục 2). Lọc tại chỗ, không tải lại trang.
 */
function MenuTabs({ tabs, active, onChange, layout }) {
  const vertical = layout === 'vertical';

  return (
    <div
      role="group"
      aria-label="Lọc theo nhóm món"
      className={
        vertical
          ? 'flex flex-col gap-1'
          : 'flex gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
      }
    >
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <button
            key={tab.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(tab.key)}
            className={[
              'inline-flex min-h-11 items-center border text-sm font-medium transition-colors',
              vertical ? 'w-full justify-start rounded-md px-3.5' : 'shrink-0 rounded-full px-4',
              isActive
                ? 'border-brand-600 bg-brand-600 text-white hover:bg-brand-700'
                : 'border-line bg-surface text-muted hover:border-brand-300 hover:text-brand-700',
            ].join(' ')}
          >
            {tab.name}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Trang Menu lấy dữ liệu thật từ API (0.2 F03):
 * - `GET /api/categories` + `GET /api/items?limit=100` (API đã lọc `isActive`, sắp `order`).
 * - Lọc theo nhóm tại chỗ; nhóm không có món thì không hiện.
 * - Có đủ trạng thái đang tải / lỗi + thử lại / chưa có món.
 */
export default function MenuBrowser() {
  const [attempt, setAttempt] = useState(0);
  const [active, setActive] = useState(ALL);
  const [state, setState] = useState({ status: 'loading', categories: [], items: [] });

  useEffect(() => {
    let cancelled = false;

    Promise.all([api.listCategories(), api.listItems({ limit: 100 })])
      .then(([categoriesData, itemsData]) => {
        if (cancelled) return;
        const categories = Array.isArray(categoriesData) ? categoriesData : [];
        const items = Array.isArray(itemsData?.items) ? itemsData.items : [];
        setState({ status: items.length > 0 ? 'ready' : 'empty', categories, items });
      })
      .catch((error) => {
        if (cancelled) return;
        setState({
          status: 'error',
          categories: [],
          items: [],
          message: error.message,
          requestId: error.requestId,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading', categories: [], items: [] });
    setActive(ALL);
    setAttempt((value) => value + 1);
  }, []);

  const groups = useMemo(
    () => buildGroups(state.categories, state.items),
    [state.categories, state.items],
  );

  if (state.status === 'loading') {
    return (
      <section
        aria-label="Thực đơn"
        aria-busy="true"
        className="mx-auto max-w-6xl px-4 py-10 lg:py-14"
      >
        <p role="status" className="sr-only">
          Đang tải thực đơn…
        </p>
        <div aria-hidden="true" className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, index) => (
            <SkeletonRow key={index} />
          ))}
        </div>
      </section>
    );
  }

  if (state.status === 'error') {
    return (
      <section aria-label="Thực đơn" className="mx-auto max-w-6xl px-4 py-10 lg:py-14">
        <div
          role="alert"
          className="max-w-2xl rounded-lg border border-line bg-danger-bg p-5 text-sm text-danger"
        >
          <p className="font-semibold">Chưa tải được thực đơn.</p>
          <p className="mt-1">{state.message}</p>
          {state.requestId && <p className="mt-1 text-xs">Mã yêu cầu: {state.requestId}</p>}
          <button
            type="button"
            onClick={retry}
            className="mt-4 inline-flex min-h-11 items-center rounded-md border border-danger/30 bg-surface px-4 font-semibold text-danger"
          >
            Thử lại
          </button>
        </div>
      </section>
    );
  }

  if (state.status === 'empty') {
    return (
      <section aria-label="Thực đơn" className="mx-auto max-w-6xl px-4 py-10 lg:py-14">
        <div className="max-w-2xl rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
          <p className="font-semibold text-ink">Quán đang cập nhật thực đơn.</p>
          <p className="mt-1">
            Bạn vui lòng xem lại sau ít phút, hoặc gọi quán để hỏi món trong hôm nay.
          </p>
        </div>
      </section>
    );
  }

  const activeGroup = groups.find((group) => group.key === active);
  // Nhóm đang chọn không còn sau khi tải lại (admin ẩn nhóm) thì quay về "Tất cả".
  const selectedKey = active !== ALL && !activeGroup ? ALL : active;
  const visibleItems = selectedKey === ALL ? state.items : activeGroup.items;
  const tabs = [{ key: ALL, name: 'Tất cả' }, ...groups.map(({ key, name }) => ({ key, name }))];

  return (
    <section aria-label="Thực đơn" className="mx-auto max-w-6xl px-4 pb-10 pt-5 lg:py-14">
      <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
        <div className="sticky top-14 z-30 -mx-4 border-y border-line bg-canvas/95 px-4 py-3 backdrop-blur lg:hidden">
          <MenuTabs tabs={tabs} active={selectedKey} onChange={setActive} layout="horizontal" />
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
              Nhóm món
            </h2>
            <div className="mt-3">
              <MenuTabs tabs={tabs} active={selectedKey} onChange={setActive} layout="vertical" />
            </div>
            <p className="mt-6 text-xs leading-relaxed text-muted">
              Giá và món hiển thị theo dữ liệu quán cập nhật. Món có thể tạm hết trong ngày.
            </p>
          </div>
        </aside>

        <div>
          <div className="mt-6 flex items-baseline justify-between gap-3 lg:mt-0">
            <h2 id="ds-mon" className="text-2xl">
              {activeGroup ? activeGroup.name : 'Tất cả món'}
            </h2>
            <p aria-live="polite" className="shrink-0 text-sm text-muted">
              {visibleItems.length} món
            </p>
          </div>

          {visibleItems.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
              Nhóm này chưa có món.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {visibleItems.map((item) => (
                <MenuItemCard key={itemKey(item)} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
