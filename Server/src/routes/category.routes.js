const router = require('express').Router();

const controller = require('../controller/category.controller');
const validate = require('../middleware/validate');
const {
  categoryCreateSchema,
  categoryUpdateSchema,
  categoryListQuerySchema,
} = require('../validation/category.validation');
const { idParamsSchema } = require('../validation/common.validation');

// TODO(3.4): gắn middleware xác thực admin cho POST/PUT/DELETE
router.get('/', validate({ query: categoryListQuerySchema }), controller.list);
router.post('/', validate({ body: categoryCreateSchema }), controller.create);
router.put(
  '/:id',
  validate({ params: idParamsSchema, body: categoryUpdateSchema }),
  controller.update,
);
router.delete('/:id', validate({ params: idParamsSchema }), controller.remove);

module.exports = router;
