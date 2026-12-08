const router = require('express').Router();

const controller = require('../controller/category.controller');
const validate = require('../middleware/validate');
const {
  categoryCreateSchema,
  categoryUpdateSchema,
  categoryListQuerySchema,
} = require('../validation/category.validation');
const { idParamsSchema } = require('../validation/common.validation');
const { requireAuth, optionalAuth, requireAdminForInactive } = require('../middleware/auth');

// Đọc công khai; riêng ?includeInactive=true yêu cầu đăng nhập (0.2 mục 6.3).
router.get(
  '/',
  validate({ query: categoryListQuerySchema }),
  optionalAuth,
  requireAdminForInactive,
  controller.list,
);

// Ghi: bắt buộc đăng nhập admin (WBS 3.4).
router.post('/', requireAuth, validate({ body: categoryCreateSchema }), controller.create);
router.put(
  '/:id',
  requireAuth,
  validate({ params: idParamsSchema, body: categoryUpdateSchema }),
  controller.update,
);
router.delete('/:id', requireAuth, validate({ params: idParamsSchema }), controller.remove);

module.exports = router;
