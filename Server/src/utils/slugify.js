/**
 * Chuyển tiếng Việt có dấu thành slug không dấu.
 * "Cà phê sữa đá" -> "ca-phe-sua-da"
 */
const MAX_LENGTH = 80;

function slugify(input) {
  return String(input ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // bỏ dấu thanh + dấu mũ
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D') // đ/Đ không bị NFD tách nên phải đổi riêng
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // mọi ký tự khác chữ/số -> gạch nối
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_LENGTH)
    .replace(/-+$/g, '');
}

module.exports = { slugify, MAX_LENGTH };
