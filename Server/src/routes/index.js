const router = require('express').Router();
const healthRoutes = require('./health.routes');
const pkg = require('../../package.json');

router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      name: pkg.description,
      version: pkg.version,
      endpoints: ['GET /api/health', 'GET /api/health/ready'],
    },
  });
});

router.use('/health', healthRoutes);

module.exports = router;
