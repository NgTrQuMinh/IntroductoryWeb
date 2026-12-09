/** Định dạng giá theo quy ước 0.2 F03: 25.000đ, không thập phân. */
export function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '';
  return `${number.toLocaleString('vi-VN')}đ`;
}
