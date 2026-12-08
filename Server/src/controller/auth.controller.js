const service = require('../services/auth.service');

async function login(req, res) {
  const data = await service.login(req.validated.body);
  res.json({ success: true, data });
}

async function me(req, res) {
  res.json({ success: true, data: service.me(req.user) });
}

async function changePassword(req, res) {
  const data = await service.changePassword(req.user.id || req.user._id, req.validated.body);
  res.json({ success: true, data });
}

module.exports = { login, me, changePassword };
