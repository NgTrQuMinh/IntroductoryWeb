const router = require('express').Router();

const controller = require('../controller/item.controller');
const validate = require('../middleware/validate');
const {
  itemCreateSchema,
  itemUpdateSchema,
  itemListQuerySchema,
} = require('../validation/item.validation');
const { idParamsSchema, slugParamsSchema } = require('../validation/common.validation');

// TODO(3.4): gắn middleware xác thực admin cho POST/PUT/DELETE
router.get('/', validate({ query: itemListQuerySchema }), controller.list);
router.get('/:slug', validate({ params: slugParamsSchema }), controller.getBySlug);
router.post('/', validate({ body: itemCreateSchema }), controller.create);
router.put('/:id', validate({ params: idParamsSchema, body: itemUpdateSchema }), controller.update);
router.delete('/:id', validate({ params: idParamsSchema }), controller.remove);

module.exports = router;
