const ApiError = require('../utils/ApiError');

/**
 * Kiểm tra dữ liệu bằng zod trước khi vào controller.
 * Kết quả đã parse (đã ép kiểu, bỏ trường lạ) nằm ở `req.validated.{params,query,body}`.
 * Không ghi đè req.query vì Express 5 coi query là getter chỉ đọc.
 *
 * @param {{ params?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny, body?: import('zod').ZodTypeAny }} schemas
 */
module.exports = function validate(schemas) {
  return function validateRequest(req, _res, next) {
    const validated = {};

    for (const key of ['params', 'query', 'body']) {
      if (!schemas[key]) continue;

      const result = schemas[key].safeParse(req[key]);
      if (!result.success) {
        const details = result.error.issues.map((issue) => ({
          field: issue.path.join('.') || key,
          message: issue.message,
        }));
        return next(ApiError.badRequest('Dữ liệu không hợp lệ', details));
      }

      validated[key] = result.data;
    }

    req.validated = validated;
    return next();
  };
};
