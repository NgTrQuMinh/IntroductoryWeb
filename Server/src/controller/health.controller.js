const { getDbState, isDbReady } = require('../config/db');
const pkg = require('../../package.json');

/** GET /api/health — server còn sống, kèm trạng thái DB */
function getHealth(req, res) {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      service: pkg.name,
      version: pkg.version,
      env: process.env.NODE_ENV || 'development',
      db: getDbState(),
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
}

/** GET /api/health/ready — 200 nếu DB sẵn sàng, 503 nếu chưa */
function getReady(req, res) {
  const ready = isDbReady();

  res.status(ready ? 200 : 503).json({
    success: ready,
    data: {
      status: ready ? 'ready' : 'not_ready',
      db: getDbState(),
      timestamp: new Date().toISOString(),
    },
  });
}

module.exports = { getHealth, getReady };
