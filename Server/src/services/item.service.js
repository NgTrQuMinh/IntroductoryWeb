const { Item, Category } = require('../model');
const ApiError = require('../utils/ApiError');

function isDuplicateKey(error) {
  return Boolean(error) && error.code === 11000;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Nhóm có thể được lọc bằng ObjectId hoặc slug (menu dùng slug trên URL). */
async function resolveCategoryId(value) {
  if (/^[0-9a-fA-F]{24}$/.test(value)) return value;

  const category = await Category.findOne({ slug: value }).select('_id');
  return category ? category._id : null;
}

/** Trả null khi lọc theo nhóm không tồn tại -> danh sách rỗng, không phải lỗi. */
async function buildFilter({ category, q, includeInactive }) {
  const filter = {};
  if (!includeInactive) filter.isActive = true;

  if (category) {
    const categoryId = await resolveCategoryId(category);
    if (!categoryId) return null;
    filter.category = categoryId;
  }

  if (q) {
    const regex = new RegExp(escapeRegExp(q), 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  return filter;
}

async function list({ page, limit, category, q, includeInactive }) {
  const filter = await buildFilter({ category, q, includeInactive });

  if (!filter) {
    return { items: [], total: 0, page, limit, totalPages: 0 };
  }

  const [items, total] = await Promise.all([
    Item.find(filter)
      .populate('category', 'name slug')
      .sort({ order: 1, name: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Item.countDocuments(filter),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
}

async function getBySlug(slug, { includeInactive = false } = {}) {
  const filter = { slug };
  if (!includeInactive) filter.isActive = true;

  const item = await Item.findOne(filter).populate('category', 'name slug');
  if (!item) throw ApiError.notFound('Không tìm thấy món');
  return item;
}

async function ensureCategory(categoryId) {
  const exists = await Category.exists({ _id: categoryId });
  if (!exists) {
    throw ApiError.badRequest('Dữ liệu không hợp lệ', [
      { field: 'category', message: 'Nhóm món không tồn tại' },
    ]);
  }
}

async function create(data) {
  await ensureCategory(data.category);

  try {
    const item = await Item.create(data);
    return item.populate('category', 'name slug');
  } catch (error) {
    if (isDuplicateKey(error)) {
      throw ApiError.conflict('Món này đã tồn tại (trùng tên hoặc slug)');
    }
    throw error;
  }
}

async function update(id, data) {
  const item = await Item.findById(id);
  if (!item) throw ApiError.notFound('Không tìm thấy món');

  if (data.category) await ensureCategory(data.category);

  Object.assign(item, data);

  try {
    await item.save();
  } catch (error) {
    if (isDuplicateKey(error)) {
      throw ApiError.conflict('Món này đã tồn tại (trùng tên hoặc slug)');
    }
    throw error;
  }

  return item.populate('category', 'name slug');
}

/** Xoá mềm: chỉ ẩn khỏi website, giữ nguyên dữ liệu và lịch sử. */
async function remove(id) {
  const item = await Item.findById(id);
  if (!item) throw ApiError.notFound('Không tìm thấy món');

  item.isActive = false;
  await item.save();
  return item;
}

module.exports = { list, getBySlug, create, update, remove };
