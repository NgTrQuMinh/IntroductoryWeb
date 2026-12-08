const { z } = require('zod');

const { EMAIL_RE } = require('../utils/validators');

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 200;

const emailSchema = z
  .string({ error: 'Email là bắt buộc' })
  .trim()
  .toLowerCase()
  .min(1, 'Email là bắt buộc')
  .max(254, 'Email tối đa 254 ký tự')
  .regex(EMAIL_RE, 'Email không hợp lệ');

/**
 * Đăng nhập: không áp quy tắc độ mạnh mật khẩu ở đây (tránh lộ chính sách),
 * chỉ kiểm tra có gửi hay không. Mật khẩu sai sẽ do bcrypt trả lời.
 */
const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: 'Mật khẩu là bắt buộc' })
    .min(1, 'Mật khẩu là bắt buộc')
    .max(PASSWORD_MAX, `Mật khẩu tối đa ${PASSWORD_MAX} ký tự`),
});

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: 'Mật khẩu hiện tại là bắt buộc' })
      .min(1, 'Mật khẩu hiện tại là bắt buộc')
      .max(PASSWORD_MAX, `Mật khẩu tối đa ${PASSWORD_MAX} ký tự`),
    newPassword: z
      .string({ error: 'Mật khẩu mới là bắt buộc' })
      .min(PASSWORD_MIN, `Mật khẩu mới cần ít nhất ${PASSWORD_MIN} ký tự`)
      .max(PASSWORD_MAX, `Mật khẩu tối đa ${PASSWORD_MAX} ký tự`),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'Mật khẩu mới phải khác mật khẩu hiện tại',
    path: ['newPassword'],
  });

module.exports = { loginSchema, changePasswordSchema, PASSWORD_MIN };
