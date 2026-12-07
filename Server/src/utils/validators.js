/** Regex/kiểm tra dùng chung cho schema — tránh khai báo trùng ở nhiều model. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Cho phép rỗng (trường không bắt buộc), chỉ kiểm tra khi có giá trị. */
function isEmail(value) {
  return !value || EMAIL_RE.test(String(value));
}

/** Số điện thoại: 8–12 chữ số sau khi bỏ khoảng trắng, dấu chấm, gạch, dấu +. */
function isPhoneNumber(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 12;
}

module.exports = { EMAIL_RE, TIME_RE, isEmail, isPhoneNumber };
