const router = require('express').Router();

const controller = require('../controller/auth.controller');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimit');
const { loginSchema, changePasswordSchema } = require('../validation/auth.validation');

// Công khai: đăng nhập, giới hạn 10 lượt / 15 phút mỗi IP (0.2 mục 6.2).
router.post('/login', loginLimiter, validate({ body: loginSchema }), controller.login);

// Yêu cầu JWT hợp lệ
router.get('/me', requireAuth, controller.me);
router.put(
  '/password',
  requireAuth,
  validate({ body: changePasswordSchema }),
  controller.changePassword,
);

module.exports = router;
