const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const {
  categoryCreateSchema,
  categoryUpdateSchema,
  categoryListQuerySchema,
} = require('../src/validation/category.validation');
const {
  itemCreateSchema,
  itemUpdateSchema,
  itemListQuerySchema,
} = require('../src/validation/item.validation');
const { idParamsSchema } = require('../src/validation/common.validation');

const CATEGORY_ID = '652f1f77bcf86cd799439011';

/** Lấy danh sách thông báo lỗi, rỗng nếu dữ liệu hợp lệ. */
function messages(schema, input) {
  const result = schema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe('category validation', () => {
  it('nhận tên hợp lệ và trim khoảng trắng', () => {
    const result = categoryCreateSchema.safeParse({ name: '  Cà phê  ' });
    assert.equal(result.success, true);
    assert.equal(result.data.name, 'Cà phê');
    assert.deepEqual(result.data.slug, undefined);
  });

  it('chuẩn hoá slug viết hoa và khoảng trắng', () => {
    const result = categoryCreateSchema.safeParse({ name: 'Cà phê', slug: ' CA-PHE ' });
    assert.equal(result.success, true);
    assert.equal(result.data.slug, 'ca-phe');
  });

  it('chặn tên rỗng, slug sai và thứ tự âm', () => {
    assert.ok(messages(categoryCreateSchema, { name: '' }).includes('Tên nhóm là bắt buộc'));
    assert.ok(messages(categoryCreateSchema, {}).includes('Tên nhóm là bắt buộc'));
    assert.ok(
      messages(categoryCreateSchema, { name: 'A', slug: 'co dau' }).includes(
        'Slug chỉ gồm chữ thường, số và gạch nối',
      ),
    );
    assert.ok(
      messages(categoryCreateSchema, { name: 'A', order: -1 }).includes('Thứ tự không được âm'),
    );
  });

  it('ép kiểu order từ chuỗi và bỏ trường lạ', () => {
    const result = categoryCreateSchema.safeParse({ name: 'Trà', order: '2', hacker: true });
    assert.equal(result.success, true);
    assert.equal(result.data.order, 2);
    assert.equal(result.data.hacker, undefined);
  });

  it('update rỗng bị chặn, update một trường thì được', () => {
    assert.ok(messages(categoryUpdateSchema, {}).includes('Cần ít nhất một trường để cập nhật'));
    assert.equal(categoryUpdateSchema.safeParse({ isActive: false }).success, true);
  });

  it('query includeInactive mặc định false', () => {
    assert.equal(categoryListQuerySchema.parse({}).includeInactive, false);
    assert.equal(categoryListQuerySchema.parse({ includeInactive: 'true' }).includeInactive, true);
    assert.ok(messages(categoryListQuerySchema, { includeInactive: 'yes' }).length > 0);
  });
});

describe('item validation', () => {
  const valid = { name: 'Cà phê sữa đá', price: 25000, category: CATEGORY_ID };

  it('nhận dữ liệu hợp lệ', () => {
    const result = itemCreateSchema.safeParse(valid);
    assert.equal(result.success, true);
    assert.equal(result.data.price, 25000);
  });

  it('ép giá từ chuỗi nhưng chặn giá lẻ và giá âm', () => {
    assert.equal(itemCreateSchema.safeParse({ ...valid, price: '25000' }).data.price, 25000);
    assert.ok(
      messages(itemCreateSchema, { ...valid, price: 25000.5 }).includes(
        'Giá phải là số nguyên (đồng)',
      ),
    );
    assert.ok(messages(itemCreateSchema, { ...valid, price: -1 }).includes('Giá không được âm'));
  });

  it('bắt buộc tên, giá và nhóm hợp lệ', () => {
    assert.ok(
      messages(itemCreateSchema, { price: 1, category: CATEGORY_ID }).includes(
        'Tên món là bắt buộc',
      ),
    );
    assert.ok(messages(itemCreateSchema, { name: 'X', category: CATEGORY_ID }).length > 0);
    assert.ok(
      messages(itemCreateSchema, { name: 'X', price: 1, category: 'abc' }).includes(
        'ID không hợp lệ',
      ),
    );
  });

  it('chặn mô tả quá 500 ký tự và bỏ trường lạ', () => {
    assert.ok(
      messages(itemCreateSchema, { ...valid, description: 'a'.repeat(501) }).includes(
        'Mô tả tối đa 500 ký tự',
      ),
    );
    const result = itemCreateSchema.safeParse({ ...valid, isFeatured: true });
    assert.equal(result.data.isFeatured, undefined);
  });

  it('update rỗng bị chặn, update giá thì được', () => {
    assert.ok(messages(itemUpdateSchema, {}).includes('Cần ít nhất một trường để cập nhật'));
    assert.equal(itemUpdateSchema.safeParse({ price: 30000 }).success, true);
  });

  it('query phân trang có mặc định và giới hạn', () => {
    const defaults = itemListQuerySchema.parse({});
    assert.deepEqual(
      { page: defaults.page, limit: defaults.limit, includeInactive: defaults.includeInactive },
      { page: 1, limit: 20, includeInactive: false },
    );

    const parsed = itemListQuerySchema.parse({ page: '2', limit: '5', includeInactive: 'true' });
    assert.equal(parsed.page, 2);
    assert.equal(parsed.limit, 5);
    assert.equal(parsed.includeInactive, true);

    assert.ok(messages(itemListQuerySchema, { limit: 101 }).includes('limit tối đa 100'));
    assert.ok(messages(itemListQuerySchema, { page: 0 }).includes('page phải lớn hơn hoặc bằng 1'));
  });

  it('cho phép lọc theo slug nhóm', () => {
    const parsed = itemListQuerySchema.parse({ category: 'ca-phe' });
    assert.equal(parsed.category, 'ca-phe');
  });
});

describe('id param', () => {
  it('chỉ nhận ObjectId 24 ký tự hex', () => {
    assert.equal(idParamsSchema.safeParse({ id: CATEGORY_ID }).success, true);
    assert.ok(messages(idParamsSchema, { id: 'abc' }).includes('ID không hợp lệ'));
  });
});
