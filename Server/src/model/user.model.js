const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const baseToJSON = require('./toJSON');
const { EMAIL_RE } = require('../utils/validators');

const PASSWORD_MIN = 8;
const BCRYPT_ROUNDS = 12;

/**
 * Tài khoản quản trị. Dự án chỉ có 1 vai trò "admin" (xem 0.2 mục 8),
 * nhưng vẫn để enum để sau này thêm "editor" mà không phải sửa schema.
 */
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email là bắt buộc'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email tối đa 254 ký tự'],
      match: [EMAIL_RE, 'Email không hợp lệ'],
    },
    // Không bao giờ trả ra API: select: false + transform ở toJSON
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    name: {
      type: String,
      required: [true, 'Tên là bắt buộc'],
      trim: true,
      maxlength: [80, 'Tên tối đa 80 ký tự'],
    },
    role: {
      type: String,
      enum: { values: ['admin'], message: 'Vai trò không hợp lệ' },
      default: 'admin',
    },
    lastLoginAt: { type: Date, default: null },
    // Đếm số lần đăng nhập sai liên tiếp + thời điểm mở khoá (0.2: khoá sau 5 lần sai)
    loginAttempts: { type: Number, default: 0, min: 0, select: false },
    lockedUntil: { type: Date, default: null, select: false },
    // Tăng mỗi lần đổi mật khẩu => token cũ hết hiệu lực (đăng xuất mọi phiên)
    tokenVersion: { type: Number, default: 0, min: 0, select: false },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        baseToJSON.transform(doc, ret);
        delete ret.passwordHash;
        delete ret.loginAttempts;
        delete ret.lockedUntil;
        delete ret.tokenVersion;
        return ret;
      },
    },
  },
);

/** Đặt mật khẩu mới: băm rồi lưu vào passwordHash. */
userSchema.methods.setPassword = async function setPassword(plainPassword) {
  const value = String(plainPassword ?? '');
  if (value.length < PASSWORD_MIN) {
    throw new Error(`Mật khẩu cần ít nhất ${PASSWORD_MIN} ký tự`);
  }
  this.passwordHash = await bcrypt.hash(value, BCRYPT_ROUNDS);
};

/**
 * So khớp mật khẩu. Query phải select('+passwordHash') thì hàm mới có dữ liệu.
 */
userSchema.methods.verifyPassword = function verifyPassword(plainPassword) {
  if (!this.passwordHash) return Promise.resolve(false);
  return bcrypt.compare(String(plainPassword ?? ''), this.passwordHash);
};

userSchema.methods.isLocked = function isLocked(now = new Date()) {
  return Boolean(this.lockedUntil && this.lockedUntil > now);
};

userSchema.methods.registerFailedLogin = function registerFailedLogin(
  maxAttempts = 5,
  lockMinutes = 15,
) {
  this.loginAttempts = (this.loginAttempts || 0) + 1;
  if (this.loginAttempts >= maxAttempts) {
    this.lockedUntil = new Date(Date.now() + lockMinutes * 60 * 1000);
    this.loginAttempts = 0;
  }
};

userSchema.methods.registerSuccessfulLogin = function registerSuccessfulLogin() {
  this.loginAttempts = 0;
  this.lockedUntil = null;
  this.lastLoginAt = new Date();
};

userSchema.statics.findByEmail = function findByEmail(email) {
  return this.findOne({
    email: String(email ?? '')
      .trim()
      .toLowerCase(),
  });
};

module.exports = mongoose.model('User', userSchema);
