const querystring = require('node:querystring');

/**
 * Chống HTTP Parameter Pollution cho query: `?limit=5&limit=101` chỉ giữ giá trị CUỐI.
 *
 * Express 5 đọc `req.query` qua getter và parse lại mỗi lần truy cập, nên middleware
 * kiểu hpp sửa tại chỗ sẽ mất tác dụng. Cách chắc chắn là thay hàm parse của Express:
 * gộp tham số trùng ngay từ bước parse.
 */
function parseQuery(source) {
  const parsed = querystring.parse(source);
  const clean = {};

  for (const key of Object.keys(parsed)) {
    const value = parsed[key];
    clean[key] = Array.isArray(value) ? value[value.length - 1] : value;
  }

  return clean;
}

module.exports = { parseQuery };
