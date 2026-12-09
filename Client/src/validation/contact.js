import { z } from 'zod';

/**
 * Kiểm tra dữ liệu form liên hệ ở client (0.2 F05).
 * Quy tắc bám theo model `messages` (3.2) và F05: tên 2–50, SĐT 8–12 số,
 * email không bắt buộc, nội dung 10–1000. Server sẽ kiểm lại lần nữa ở WBS 5.1.
 *
 * Mỗi trường chỉ trả một lỗi đầu tiên để thông báo dưới ô luôn rõ ràng.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const countDigits = (value) => String(value).replace(/\D/g, '').length;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập họ tên.' });
      } else if (value.length < 2) {
        ctx.addIssue({ code: 'custom', message: 'Họ tên cần ít nhất 2 ký tự.' });
      } else if (value.length > 50) {
        ctx.addIssue({ code: 'custom', message: 'Họ tên tối đa 50 ký tự.' });
      }
    }),

  phone: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const digits = countDigits(value);
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập số điện thoại.' });
      } else if (!/^[0-9+\s().-]+$/.test(value) || digits < 8 || digits > 12) {
        ctx.addIssue({ code: 'custom', message: 'Số điện thoại chưa đúng (8–12 số).' });
      }
    }),

  email: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (value.length > 254) {
        ctx.addIssue({ code: 'custom', message: 'Email tối đa 254 ký tự.' });
      } else if (value && !EMAIL_RE.test(value)) {
        ctx.addIssue({ code: 'custom', message: 'Email chưa đúng định dạng.' });
      }
    }),

  content: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập nội dung.' });
      } else if (value.length < 10) {
        ctx.addIssue({ code: 'custom', message: 'Nội dung cần ít nhất 10 ký tự.' });
      } else if (value.length > 1000) {
        ctx.addIssue({ code: 'custom', message: 'Nội dung tối đa 1000 ký tự.' });
      }
    }),

  // Honeypot: người thật không thấy ô này; có giá trị nghĩa là bot (F05).
  website: z.string().optional(),
});
