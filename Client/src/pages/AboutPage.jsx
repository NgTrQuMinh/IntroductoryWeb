import { Link } from 'react-router-dom';

import PagePlaceholder from '../components/PagePlaceholder.jsx';

export default function AboutPage() {
  return (
    <PagePlaceholder
      code="4.5"
      title="Giới thiệu quán"
      description="Câu chuyện của Nhà Gỗ, không gian và những điều quán tin: cà phê rang mộc, bánh làm trong ngày, một chỗ ngồi yên cho buổi sáng chậm."
    >
      <p className="mt-6 rounded-md border border-dashed border-line bg-surface p-4 text-sm text-muted">
        Nội dung rich-text và ảnh không gian sẽ lấy từ <code>GET /api/settings</code> khi API cài
        đặt hoàn thiện. Hiện đây là trang giữ chỗ để kiểm tra điều hướng.
      </p>
      <Link
        to="/menu"
        className="mt-8 inline-flex min-h-11 items-center rounded-md bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
      >
        Xem menu quán
      </Link>
    </PagePlaceholder>
  );
}
