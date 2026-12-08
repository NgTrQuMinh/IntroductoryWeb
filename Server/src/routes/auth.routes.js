const router = require('express').Router();

const controller = require('../controller/auth.controller');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { loginSchema, changePasswordSchema } = require('../validation/auth.validation');

// Công khai: đăng nhập (3.5 sẽ thêm rate limit 10 lượt / 15 phút)
router.post('/login', validate({ body: loginSchema }), controller.login);

// Yêu cầu JWT hợp lệ
router.get('/me', requireAuth, controller.me);
router.put(
  '/password',
  requireAuth,
  validate({ body: changePasswordSchema }),
  controller.changePassword,
);

module.exports = router;
