const router = require('express').Router();

const healthRoutes = require('./health.routes');
const categoryRoutes = require('./category.routes');
const itemRoutes = require('./item.routes');
const pkg = require('../../package.json');

router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      name: pkg.description,
      version: pkg.version,
      endpoints: [
        'GET /api/health',
        'GET /api/health/ready',
        'GET /api/categories',
        'POST /api/categories',
        'PUT /api/categories/:id',
        'DELETE /api/categories/:id',
        'GET /api/items',
        'GET /api/items/:slug',
        'POST /api/items',
        'PUT /api/items/:id',
        'DELETE /api/items/:id',
      ],
    },
  });
});

router.use('/health', healthRoutes);
router.use('/categories', categoryRoutes);
router.use('/items', itemRoutes);

module.exports = router;
