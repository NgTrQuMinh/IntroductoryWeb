import PagePlaceholder from '../components/PagePlaceholder.jsx';

export default function ContactPage() {
  return (
    <PagePlaceholder
      code="4.6"
      title="Liên hệ & đường tới quán"
      description="Địa chỉ, giờ mở cửa, số điện thoại, bản đồ và form gửi tin nhắn. Form sẽ có kiểm tra dữ liệu và giới hạn tần suất gửi."
    >
      <p className="mt-6 rounded-md border border-dashed border-line bg-surface p-4 text-sm text-muted">
        Form liên hệ sẽ gọi <code>POST /api/contact</code> với zod + honeypot + rate limit 5 lượt/10
        phút (đã cấu hình sẵn ở WBS 3.5).
      </p>
    </PagePlaceholder>
  );
}
