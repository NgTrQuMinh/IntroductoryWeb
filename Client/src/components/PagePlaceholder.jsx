/**
 * Khối nội dung tạm cho các trang sẽ hoàn thiện ở việc sau (4.2–4.6).
 * Giữ đúng bố cục chung để khi thay nội dung thật không phải sửa router.
 */
export default function PagePlaceholder({ code, title, description, children }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">WBS {code}</p>
      <h1 className="mt-2 text-3xl lg:text-4xl">{title}</h1>
      <p className="mt-4 max-w-prose text-muted">{description}</p>
      {children}
    </section>
  );
}
