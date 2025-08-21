module.exports = function isAgentOrAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  if (req.user.role === 'agent' || req.user.role === 'admin') return next();
  return res.status(403).json({ message: 'Forbidden: agent/admin only' });
};
