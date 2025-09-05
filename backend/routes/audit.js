const express = require('express');
const router = express.Router();
const AuditLog = require('../models/AuditLog');
const authenticate = require('../middleware/auth');

// RBAC: เฉพาะ admin เท่านั้น
router.get('/', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const filter = {};

    // ฟิลเตอร์ที่พบบ่อย
    if (req.query.action) filter.action = req.query.action;
    if (req.query.actorId) filter['actor.id'] = req.query.actorId;
    if (req.query.ticketId) filter['target.ticketId'] = req.query.ticketId;
    if (req.query.userId) filter['target.userId'] = req.query.userId;

    // ช่วงเวลา
    if (req.query.from || req.query.to) {
      filter.at = {};
      if (req.query.from) filter.at.$gte = new Date(req.query.from);
      if (req.query.to) filter.at.$lte = new Date(req.query.to);
    }

    const [data, total] = await Promise.all([
      AuditLog.find(filter).sort({ at: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      AuditLog.countDocuments(filter)
    ]);

    res.json({
      data, total, page, limit,
      hasNext: page * limit < total,
      hasPrev: page > 1
    });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;