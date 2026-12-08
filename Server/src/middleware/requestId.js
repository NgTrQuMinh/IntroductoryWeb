const crypto = require('node:crypto');

/**
 * Gắn mã yêu cầu vào mọi response để tra log khi khách báo lỗi.
 * Dùng lại header X-Request-Id của client nếu có, nhưng chỉ chấp nhận ký tự an toàn.
 */
module.exports = function requestId(req, res, next) {
  const incoming = req.get('x-request-id');
  const id = incoming && /^[\w.-]{8,100}$/.test(incoming) ? incoming : crypto.randomUUID();

  req.id = id;
  res.set('X-Request-Id', id);
  next();
};
