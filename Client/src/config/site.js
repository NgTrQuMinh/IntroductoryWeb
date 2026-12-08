import { APP_NAME } from './env.js';

/**
 * Thông tin cơ sở hiển thị ở header/footer.
 *
 * [giả định] Toàn bộ giá trị dưới đây lấy từ biên bản khảo sát 0.1 và wireframe 1.2
 * (địa chỉ/SĐT mẫu) vì khách chưa cung cấp thông tin thật. Khi API `GET /api/settings`
 * hoàn thiện (Phase 5), thay các hằng này bằng dữ liệu từ settings — không sửa component.
 */
const ADDRESS_TEXT = '123 đường ABC, phường XYZ, Hà Nội';

export const SITE = {
  name: APP_NAME,
  tagline: 'Cà phê rang tại quán, bánh nướng mỗi sáng.',
  address: {
    text: ADDRESS_TEXT,
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS_TEXT)}`,
  },
  phone: {
    display: '0905 123 456',
    href: 'tel:+84905123456',
  },
  zalo: 'https://zalo.me/0905123456',
  email: 'xin-chao@nhago.vn',
  openingHours: '07:00 – 22:00 hằng ngày',
  // Facebook để trống vì khách chưa cung cấp URL; footer tự ẩn khi rỗng.
  social: {
    facebook: '',
    zalo: 'https://zalo.me/0905123456',
  },
};
