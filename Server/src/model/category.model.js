const mongoose = require('mongoose');
const baseToJSON = require('./toJSON');
const { slugify, MAX_LENGTH } = require('../utils/slugify');

/** Nhóm món (Cà phê, Trà, Bánh...). */
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tên nhóm là bắt buộc'],
      trim: true,
      maxlength: [60, 'Tên nhóm tối đa 60 ký tự'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [MAX_LENGTH, `Slug tối đa ${MAX_LENGTH} ký tự`],
    },
    order: { type: Number, default: 0, min: [0, 'Thứ tự không được âm'] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false, toJSON: baseToJSON },
);

// Sinh slug từ tên nếu client không gửi lên
categorySchema.pre('validate', function fillSlug() {
  if (!this.slug) this.slug = slugify(this.name);
});

categorySchema.path('slug').validate(function requiredSlug(value) {
  // Tên toàn ký tự đặc biệt có thể tạo ra slug rỗng
  return typeof value === 'string' && value.length > 0;
}, 'Không tạo được slug từ tên nhóm, vui lòng nhập slug thủ công');

categorySchema.index({ order: 1 });

module.exports = mongoose.model('Category', categorySchema);
