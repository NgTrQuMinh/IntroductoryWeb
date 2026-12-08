/**
 * Xử lý lỗi tập trung. Phải giữ đủ 4 tham số để Express nhận diện error handler.
 * Không trả stack trace hay chi tiết lỗi hệ thống ra ngoài ở môi trường production.
 */
module.exports = function errorHandler(err, req, res, _next) {
  const status = err.status || err.statusCode || 500;

  if (status >= 500) {
    console.error('[error]', err);
  }

  const error = {
    code: err.code || (status >= 500 ? 'INTERNAL' : 'ERROR'),
    message:
      status >= 500 ? 'Đã có lỗi xảy ra, vui lòng thử lại sau.' : err.message || 'Yêu cầu lỗi.',
  };

  // details chỉ dùng cho lỗi 4xx do người dùng gửi sai (vd: từng trường validation)
  if (status < 500 && Array.isArray(err.details) && err.details.length > 0) {
    error.details = err.details;
  }

  // Chuẩn HTTP: 401 nên kèm WWW-Authenticate để client biết dùng Bearer token.
  if (status === 401) {
    res.set('WWW-Authenticate', 'Bearer');
  }

  res.status(status).json({ success: false, error });
};
