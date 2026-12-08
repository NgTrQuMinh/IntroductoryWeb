const { z } = require('zod');
const { slugSchema, includeInactiveSchema } = require('./common.validation');

const categoryFields = {
  name: z
    .string({ error: 'Tên nhóm là bắt buộc' })
    .trim()
    .min(1, 'Tên nhóm là bắt buộc')
    .max(60, 'Tên nhóm tối đa 60 ký tự'),
  slug: slugSchema.optional(),
  order: z.coerce
    .number({ error: 'Thứ tự phải là số' })
    .int('Thứ tự phải là số nguyên')
    .min(0, 'Thứ tự không được âm')
    .optional(),
  isActive: z.boolean({ error: 'isActive phải là true hoặc false' }).optional(),
};

const categoryCreateSchema = z.object(categoryFields);

const categoryUpdateSchema = z
  .object(categoryFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Cần ít nhất một trường để cập nhật',
  });

const categoryListQuerySchema = z.object({ includeInactive: includeInactiveSchema });

module.exports = { categoryCreateSchema, categoryUpdateSchema, categoryListQuerySchema };
