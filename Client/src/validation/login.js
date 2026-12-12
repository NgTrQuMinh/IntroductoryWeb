import { z } from 'zod';

/**
 * Kiểm tra dữ liệu đăng nhập ở client (0.2 F06.1).
 * Server kiểm lại lần nữa bằng zod (3.4); ở đây chỉ chặn lỗi rõ ràng trước khi gửi request.
 * Không áp quy tắc độ mạnh mật khẩu khi đăng nhập (tránh lộ chính sách).
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập email.' });
      } else if (value.length > 254) {
        ctx.addIssue({ code: 'custom', message: 'Email tối đa 254 ký tự.' });
      } else if (!EMAIL_RE.test(value)) {
        ctx.addIssue({ code: 'custom', message: 'Email chưa đúng định dạng.' });
      }
    }),

  password: z.string().superRefine((value, ctx) => {
    if (!value) {
      ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập mật khẩu.' });
    } else if (value.length > 200) {
      ctx.addIssue({ code: 'custom', message: 'Mật khẩu tối đa 200 ký tự.' });
    }
  }),
});
