const { User } = require('../model');
const ApiError = require('../utils/ApiError');
const { verifyToken } = require('../utils/token');

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;
// tokenVersion bị select:false nên phải xin tường minh để so với token.
const AUTH_SELECT = '+tokenVersion';

/** Đọc token từ header `Authorization: Bearer <token>`; trả null nếu không đúng dạng. */
function readBearerToken(req) {
  const header = req.get('authorization') || '';
  const [scheme, value] = header.trim().split(/\s+/);
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !value) return null;
  return value;
}

/**
 * Xác thực token và tải lại người dùng từ CSDL.
 * Trả `{ user }` khi hợp lệ, `{ error }` (ApiError 401) khi không.
 */
async function resolveUser(token) {
  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    const expired = error && error.name === 'TokenExpiredError';
    return {
      error: ApiError.unauthorized(
        expired
          ? 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại'
          : 'Phiên đăng nhập không hợp lệ',
      ),
    };
  }

  if (!payload.sub || !OBJECT_ID_RE.test(String(payload.sub))) {
    return { error: ApiError.unauthorized('Phiên đăng nhập không hợp lệ') };
  }

  const user = await User.findById(payload.sub).select(AUTH_SELECT);
  if (!user) {
    return { error: ApiError.unauthorized('Tài khoản không còn tồn tại') };
  }

  // Đổi mật khẩu sẽ tăng tokenVersion => token phát hành trước đó bị từ chối.
  if ((user.tokenVersion || 0) !== (payload.tv || 0)) {
    return {
      error: ApiError.unauthorized('Phiên đăng nhập đã bị thu hồi, vui lòng đăng nhập lại'),
    };
  }

  return { user };
}

/** Bắt buộc đăng nhập: không có token hợp lệ -> 401. */
async function requireAuth(req, _res, next) {
  try {
    const token = readBearerToken(req);
    if (!token) {
      return next(ApiError.unauthorized('Cần đăng nhập để thực hiện thao tác này'));
    }

    const { user, error } = await resolveUser(token);
    if (error) return next(error);

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

/** Gắn `req.user` nếu client có token hợp lệ, còn lại vẫn cho đi tiếp (dùng cho API công khai). */
async function optionalAuth(req, _res, next) {
  try {
    const token = readBearerToken(req);
    if (token) {
      const { user } = await resolveUser(token);
      if (user) req.user = user;
    }
    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * `?includeInactive=true` chỉ dành cho admin (0.2 mục 6.3).
 * Phải đặt sau `validate` (để có `req.validated.query`) và `optionalAuth`.
 */
function requireAdminForInactive(req, _res, next) {
  if (req.validated && req.validated.query && req.validated.query.includeInactive && !req.user) {
    return next(ApiError.unauthorized('Cần đăng nhập để xem cả mục đã ẩn'));
  }
  return next();
}

module.exports = { requireAuth, optionalAuth, requireAdminForInactive, readBearerToken };
