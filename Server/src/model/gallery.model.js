const mongoose = require('mongoose');
const baseToJSON = require('./toJSON');

/** Ảnh thư viện (F09 — P2). Chỉ quản lý metadata; file nằm ở /uploads. */
const gallerySchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: [true, 'Đường dẫn ảnh là bắt buộc'],
      trim: true,
      maxlength: [500, 'Đường dẫn ảnh tối đa 500 ký tự'],
    },
    caption: {
      type: String,
      default: '',
      trim: true,
      maxlength: [200, 'Chú thích tối đa 200 ký tự'],
    },
    order: { type: Number, default: 0, min: [0, 'Thứ tự không được âm'] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false, collection: 'gallery', toJSON: baseToJSON },
);

// Trang thư viện công khai: ảnh đang hiện, đúng thứ tự
gallerySchema.index({ isActive: 1, order: 1 });

module.exports = mongoose.model('Gallery', gallerySchema);
