import PagePlaceholder from '../components/PagePlaceholder.jsx';

export default function MenuPage() {
  return (
    <PagePlaceholder
      code="4.4"
      title="Menu"
      description="Danh sách món theo nhóm, giá rõ ràng, ảnh thật của quán. Bộ lọc nhóm và tìm kiếm sẽ được thêm ở việc 4.4."
    >
      <p className="mt-6 rounded-md border border-dashed border-line bg-surface p-4 text-sm text-muted">
        Trang này sẽ gọi <code>GET /api/categories</code> và <code>GET /api/items</code> — hai API
        đã chạy từ Phase 3.
      </p>
    </PagePlaceholder>
  );
}
