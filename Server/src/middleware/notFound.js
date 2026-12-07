/** Trả 404 theo đúng định dạng lỗi của API */
module.exports = function notFound(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Không tìm thấy ${req.method} ${req.originalUrl}`,
    },
  });
};
