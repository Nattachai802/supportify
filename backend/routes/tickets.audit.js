const express = require('express');
const router = express.Router({ mergeParams: true });
const AuditLog = require('../models/AuditLog');
const Ticket = require('../models/Ticket');
const authenticate = require('../middleware/auth');

// Owner/Assignee/Admin เท่านั้นที่ดูประวัติของ Ticket นี้ได้
router.get('/:id/audit', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id).select('userId assignee').lean();
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    const isOwner = ticket.userId?.toString() === req.user.id;
    const isAssignee = ticket.assignee?.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAssignee && !isAdmin) return res.status(403).json({ message: 'Forbidden' });

    const logs = await AuditLog.find({ 'target.ticketId': ticket._id }).sort({ at: -1 }).limit(200).lean();
    res.json({ data: logs });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;