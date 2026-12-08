const { z } = require('zod');
const { slugSchema, objectIdSchema, includeInactiveSchema } = require('./common.validation');

const itemFields = {
  name: z
    .string({ error: 'Tên món là bắt buộc' })
    .trim()
    .min(1, 'Tên món là bắt buộc')
    .max(120, 'Tên món tối đa 120 ký tự'),
  slug: slugSchema.optional(),
  description: z
    .string({ error: 'Mô tả phải là chuỗi' })
    .trim()
    .max(500, 'Mô tả tối đa 500 ký tự')
    .optional(),
  price: z.coerce
    .number({ error: 'Giá là bắt buộc và phải là số' })
    .int('Giá phải là số nguyên (đồng)')
    .min(0, 'Giá không được âm'),
  unit: z
    .string({ error: 'Đơn vị phải là chuỗi' })
    .trim()
    .max(20, 'Đơn vị tối đa 20 ký tự')
    .optional(),
  image: z
    .string({ error: 'Đường dẫn ảnh phải là chuỗi' })
    .trim()
    .max(500, 'Đường dẫn ảnh tối đa 500 ký tự')
    .optional(),
  category: objectIdSchema,
  order: z.coerce
    .number({ error: 'Thứ tự phải là số' })
    .int('Thứ tự phải là số nguyên')
    .min(0, 'Thứ tự không được âm')
    .optional(),
  isActive: z.boolean({ error: 'isActive phải là true hoặc false' }).optional(),
};

const itemCreateSchema = z.object(itemFields);

const itemUpdateSchema = z
  .object(itemFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Cần ít nhất một trường để cập nhật',
  });

const itemListQuerySchema = z.object({
  page: z.coerce
    .number({ error: 'page phải là số' })
    .int('page phải là số nguyên')
    .min(1, 'page phải lớn hơn hoặc bằng 1')
    .max(10000, 'page tối đa 10000')
    .default(1),
  limit: z.coerce
    .number({ error: 'limit phải là số' })
    .int('limit phải là số nguyên')
    .min(1, 'limit phải lớn hơn hoặc bằng 1')
    .max(100, 'limit tối đa 100')
    .default(20),
  // Nhận cả ObjectId lẫn slug của nhóm
  category: z
    .string({ error: 'category phải là chuỗi' })
    .trim()
    .min(1, 'category không được rỗng')
    .max(100, 'category tối đa 100 ký tự')
    .optional(),
  q: z.string({ error: 'q phải là chuỗi' }).trim().max(100, 'Từ khoá tối đa 100 ký tự').optional(),
  includeInactive: includeInactiveSchema,
});

module.exports = { itemCreateSchema, itemUpdateSchema, itemListQuerySchema };
