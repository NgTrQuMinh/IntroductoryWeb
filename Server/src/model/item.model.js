const mongoose = require('mongoose');
const baseToJSON = require('./toJSON');
const { slugify, MAX_LENGTH } = require('../utils/slugify');

/** Món trong menu. Giá lưu số nguyên đồng (25.000), không dùng số thực. */
const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tên món là bắt buộc'],
      trim: true,
      maxlength: [120, 'Tên món tối đa 120 ký tự'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [MAX_LENGTH, `Slug tối đa ${MAX_LENGTH} ký tự`],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Mô tả tối đa 500 ký tự'],
    },
    price: {
      type: Number,
      required: [true, 'Giá là bắt buộc'],
      min: [0, 'Giá không được âm'],
      validate: {
        validator: Number.isInteger,
        message: 'Giá phải là số nguyên (đơn vị đồng)',
      },
    },
    unit: {
      type: String,
      default: 'phần',
      trim: true,
      maxlength: [20, 'Đơn vị tối đa 20 ký tự'],
    },
    image: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Đường dẫn ảnh tối đa 500 ký tự'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Món phải thuộc một nhóm'],
    },
    order: { type: Number, default: 0, min: [0, 'Thứ tự không được âm'] },
    // Xoá mềm: chỉ ẩn khỏi website, không xoá khỏi CSDL (0.2 mục 6.3 - DELETE /items/:id)
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false, toJSON: baseToJSON },
);

itemSchema.pre('validate', function fillSlug() {
  if (!this.slug) this.slug = slugify(this.name);
});

itemSchema.path('slug').validate(function requiredSlug(value) {
  return typeof value === 'string' && value.length > 0;
}, 'Không tạo được slug từ tên món, vui lòng nhập slug thủ công');

// Truy vấn menu công khai: lọc theo nhóm + chỉ món đang bán, sắp theo order
itemSchema.index({ category: 1 });
itemSchema.index({ isActive: 1, order: 1 });

module.exports = mongoose.model('Item', itemSchema);
