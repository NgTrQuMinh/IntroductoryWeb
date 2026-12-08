const router = require('express').Router();

const controller = require('../controller/item.controller');
const validate = require('../middleware/validate');
const {
  itemCreateSchema,
  itemUpdateSchema,
  itemListQuerySchema,
} = require('../validation/item.validation');
const { idParamsSchema, slugParamsSchema } = require('../validation/common.validation');
const { requireAuth, optionalAuth, requireAdminForInactive } = require('../middleware/auth');

// Đọc công khai; riêng ?includeInactive=true yêu cầu đăng nhập (0.2 mục 6.3).
router.get(
  '/',
  validate({ query: itemListQuerySchema }),
  optionalAuth,
  requireAdminForInactive,
  controller.list,
);
router.get('/:slug', validate({ params: slugParamsSchema }), controller.getBySlug);

// Ghi: bắt buộc đăng nhập admin (WBS 3.4).
router.post('/', requireAuth, validate({ body: itemCreateSchema }), controller.create);
router.put(
  '/:id',
  requireAuth,
  validate({ params: idParamsSchema, body: itemUpdateSchema }),
  controller.update,
);
router.delete('/:id', requireAuth, validate({ params: idParamsSchema }), controller.remove);

module.exports = router;
