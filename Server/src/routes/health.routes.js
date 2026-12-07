const router = require('express').Router();
const { getHealth, getReady } = require('../controller/health.controller');

router.get('/', getHealth);
router.get('/ready', getReady);

module.exports = router;
