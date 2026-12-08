/**
 * Cấu hình toJSON dùng chung: trả `id` (chuỗi) thay cho `_id` để client dễ dùng,
 * đồng thời bỏ `__v`. Schema nào cần ẩn thêm trường thì tự viết transform riêng
 * và gọi transform này trước.
 */
module.exports = {
  virtuals: true,
  transform(_doc, ret) {
    if (ret._id !== undefined) {
      ret.id = String(ret._id);
      delete ret._id;
    }
    return ret;
  },
};
