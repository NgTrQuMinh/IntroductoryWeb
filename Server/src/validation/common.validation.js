const { z } = require('zod');

const slugSchema = z
  .string({ error: 'Slug phải là chuỗi' })
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug chỉ gồm chữ thường, số và gạch nối')
  .max(80, 'Slug tối đa 80 ký tự');

const objectIdSchema = z
  .string({ error: 'ID không hợp lệ' })
  .regex(/^[0-9a-fA-F]{24}$/, 'ID không hợp lệ');

const idParamsSchema = z.object({ id: objectIdSchema });

const slugParamsSchema = z.object({
  slug: z
    .string({ error: 'Slug không hợp lệ' })
    .trim()
    .min(1, 'Slug không hợp lệ')
    .max(80, 'Slug không hợp lệ'),
});

const includeInactiveSchema = z
  .enum(['true', 'false'], { error: 'includeInactive chỉ nhận true hoặc false' })
  .optional()
  .transform((value) => value === 'true');

module.exports = {
  slugSchema,
  objectIdSchema,
  idParamsSchema,
  slugParamsSchema,
  includeInactiveSchema,
};
