const { Category, Item } = require('../model');
const ApiError = require('../utils/ApiError');

function isDuplicateKey(error) {
  return Boolean(error) && error.code === 11000;
}

/** Danh sách nhóm: khách chỉ thấy nhóm đang hiện, admin xem cả nhóm ẩn. */
function list({ includeInactive }) {
  const filter = includeInactive ? {} : { isActive: true };
  return Category.find(filter).sort({ order: 1, name: 1 });
}

async function getById(id) {
  const category = await Category.findById(id);
  if (!category) throw ApiError.notFound('Không tìm thấy nhóm món');
  return category;
}

async function create(data) {
  try {
    return await Category.create(data);
  } catch (error) {
    if (isDuplicateKey(error)) {
      throw ApiError.conflict('Nhóm món này đã tồn tại (trùng tên hoặc slug)');
    }
    throw error;
  }
}

async function update(id, data) {
  const category = await getById(id);
  Object.assign(category, data);

  try {
    await category.save();
  } catch (error) {
    if (isDuplicateKey(error)) {
      throw ApiError.conflict('Nhóm món này đã tồn tại (trùng tên hoặc slug)');
    }
    throw error;
  }

  return category;
}

/**
 * Xoá mềm, nhưng chặn khi nhóm còn món ĐANG HIỂN THỊ để menu không bị trống nhóm.
 * Món đã ẩn không chặn, vì nó không xuất hiện trên website và vẫn có thể chuyển nhóm sau.
 */
async function remove(id) {
  const category = await getById(id);
  const activeItemCount = await Item.countDocuments({ category: category._id, isActive: true });

  if (activeItemCount > 0) {
    throw ApiError.conflict(
      `Nhóm còn ${activeItemCount} món đang hiển thị, không thể xoá. Hãy ẩn hoặc chuyển các món trước.`,
    );
  }

  category.isActive = false;
  await category.save();
  return category;
}

module.exports = { list, getById, create, update, remove };
