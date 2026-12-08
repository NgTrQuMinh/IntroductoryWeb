/**
 * Lỗi có chủ đích của API — errorHandler đọc status/code/details để trả đúng định dạng.
 * Dùng cho các trường hợp đã lường trước (400, 404, 409), không dùng cho lỗi hệ thống.
 */
class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    if (details) this.details = details;
  }

  static badRequest(message = 'Dữ liệu không hợp lệ', details) {
    return new ApiError(400, 'VALIDATION_ERROR', message, details);
  }

  static notFound(message = 'Không tìm thấy dữ liệu') {
    return new ApiError(404, 'NOT_FOUND', message);
  }

  static conflict(message) {
    return new ApiError(409, 'CONFLICT', message);
  }

  static unauthorized(message = 'Cần đăng nhập để thực hiện thao tác này') {
    return new ApiError(401, 'UNAUTHORIZED', message);
  }

  static tooManyRequests(message = 'Quá nhiều yêu cầu, vui lòng thử lại sau') {
    return new ApiError(429, 'TOO_MANY_REQUESTS', message);
  }
}

module.exports = ApiError;
