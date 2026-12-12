/** Định dạng giá theo quy ước 0.2 F03: 25.000đ, không thập phân. */
export function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '';
  return `${number.toLocaleString('vi-VN')}đ`;
}

/** Định dạng thời điểm cho khu quản trị; giá trị rỗng/sai trả dấu gạch ngang. */
export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}
