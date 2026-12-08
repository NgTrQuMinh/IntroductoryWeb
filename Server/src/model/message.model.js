const mongoose = require('mongoose');
const baseToJSON = require('./toJSON');
const { isEmail, isPhoneNumber } = require('../utils/validators');

/**
 * Tin nhắn từ form liên hệ (F05).
 * Không lưu IP thô — chỉ lưu hash để chống spam mà không xâm phạm dữ liệu cá nhân.
 */
const messageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Họ tên là bắt buộc'],
      trim: true,
      maxlength: [80, 'Họ tên tối đa 80 ký tự'],
    },
    phone: {
      type: String,
      required: [true, 'Số điện thoại là bắt buộc'],
      trim: true,
      maxlength: [20, 'Số điện thoại tối đa 20 ký tự'],
      validate: {
        validator: isPhoneNumber,
        message: 'Số điện thoại chưa đúng (8–12 số)',
      },
    },
    email: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email tối đa 254 ký tự'],
      validate: {
        validator: isEmail,
        message: 'Email không hợp lệ',
      },
    },
    content: {
      type: String,
      required: [true, 'Nội dung là bắt buộc'],
      trim: true,
      minlength: [10, 'Nội dung cần ít nhất 10 ký tự'],
      maxlength: [1000, 'Nội dung tối đa 1000 ký tự'],
    },
    isRead: { type: Boolean, default: false },
    // Chỉ dùng nội bộ (chống spam) — select: false + không trả ra JSON
    ipHash: { type: String, default: '', select: false },
    userAgent: { type: String, default: '', maxlength: 300, select: false },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        baseToJSON.transform(doc, ret);
        delete ret.ipHash;
        delete ret.userAgent;
        return ret;
      },
    },
  },
);

// Admin xem tin chưa đọc mới nhất trước
messageSchema.index({ isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
