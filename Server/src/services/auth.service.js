const bcrypt = require('bcryptjs');

const { User } = require('../model');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/token');

const MAX_ATTEMPTS = 5; // 0.2 F06.1: sai 5 lần liên tiếp thì khoá
const LOCK_MINUTES = 15;
const LOGIN_SELECT = '+passwordHash +loginAttempts +lockedUntil +tokenVersion';

// Hash của một mật khẩu ngẫu nhiên: dùng để tốn thời gian tương đương khi email không tồn tại,
// tránh lộ email nào có tài khoản qua chênh lệch thời gian phản hồi.
const DUMMY_HASH = '$2b$12$gGAjgqbQc2Fex6PVeZH8uOuFgawQKXYNRNKu0UeXHc7xTT1pEXCUu';

// Email hoặc mật khẩu sai luôn trả cùng một thông báo (không cho dò tài khoản).
const INVALID_CREDENTIALS = 'Email hoặc mật khẩu không đúng';

function lockMessage(lockedUntil) {
  const minutes = Math.max(1, Math.ceil((lockedUntil.getTime() - Date.now()) / 60000));
  return `Tài khoản tạm khoá do nhập sai nhiều lần. Vui lòng thử lại sau ${minutes} phút`;
}

function publicUser(user) {
  return {
    id: String(user.id || user._id),
    email: user.email,
    name: user.name,
    role: user.role,
    lastLoginAt: user.lastLoginAt || null,
  };
}

/**
 * Đăng nhập admin: email + mật khẩu -> JWT 7 ngày.
 * Sai 5 lần liên tiếp khoá 15 phút (đếm lưu trong users.loginAttempts / lockedUntil).
 */
async function login({ email, password }) {
  const user = await User.findByEmail(email).select(LOGIN_SELECT);

  if (!user) {
    await bcrypt.compare(String(password), DUMMY_HASH);
    throw ApiError.unauthorized(INVALID_CREDENTIALS);
  }

  if (user.isLocked()) {
    throw ApiError.tooManyRequests(lockMessage(user.lockedUntil));
  }

  const matched = await user.verifyPassword(password);
  if (!matched) {
    user.registerFailedLogin(MAX_ATTEMPTS, LOCK_MINUTES);
    await user.save();

    if (user.isLocked()) throw ApiError.tooManyRequests(lockMessage(user.lockedUntil));
    throw ApiError.unauthorized(INVALID_CREDENTIALS);
  }

  user.registerSuccessfulLogin();
  await user.save();

  return {
    token: signToken(user),
    tokenExpiresIn: env.jwtExpiresIn,
    user: publicUser(user),
  };
}

/** Thông tin admin của phiên hiện tại. */
function me(user) {
  return publicUser(user);
}

/**
 * Đổi mật khẩu: phải đúng mật khẩu cũ.
 * Tăng tokenVersion để mọi token phát hành trước đó hết hiệu lực, rồi trả token mới cho phiên này.
 */
async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select(LOGIN_SELECT);
  if (!user) throw ApiError.unauthorized('Tài khoản không còn tồn tại');

  const matched = await user.verifyPassword(currentPassword);
  if (!matched) {
    throw ApiError.badRequest('Dữ liệu không hợp lệ', [
      { field: 'currentPassword', message: 'Mật khẩu hiện tại không đúng' },
    ]);
  }

  if (await user.verifyPassword(newPassword)) {
    throw ApiError.badRequest('Dữ liệu không hợp lệ', [
      { field: 'newPassword', message: 'Mật khẩu mới phải khác mật khẩu hiện tại' },
    ]);
  }

  await user.setPassword(newPassword);
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  return {
    token: signToken(user),
    tokenExpiresIn: env.jwtExpiresIn,
    user: publicUser(user),
  };
}

module.exports = { login, me, changePassword, MAX_ATTEMPTS, LOCK_MINUTES };
