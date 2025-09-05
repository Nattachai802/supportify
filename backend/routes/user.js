const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Authenticate = require('../middleware/auth'); // JWT middleware
const isAdmin = require('../middleware/isAdmin');
const { logAudit, actorFromReq, ctxFromReq } = require('../utils/audit');

// GET /api/users - List users with optional filters and pagination (admin only)
router.get('/', Authenticate, isAdmin, async (req, res) => {
  try {
    const { role, department, q, page, limit, sort } = req.query;
    const filter = {};

    // role สามารถส่งมาได้หลายค่า คั่นด้วย comma
    if (role) {
      const roleList = String(role).split(',').map(r => r.trim()).filter(Boolean);
      if (roleList.length) filter.role = { $in: roleList };
    }
    if (department) filter.department = department;
    if (q) {
      const regex = new RegExp(q, 'i');
      filter.$or = [{ username: regex }, { email: regex }];
    }

    const p = Number(page) > 0 ? Number(page) : 1;
    const l = Number(limit) > 0 ? Number(limit) : 20;
    // รองรับรูปแบบ sort="updatedAt,-1" หรือ sort='{"updatedAt":-1}'
    let sortObj = { updatedAt: -1 };
    if (sort) {
      try {
        sortObj = typeof sort === 'string' && sort.trim().startsWith('{')
          ? JSON.parse(sort)
          : (() => {
              const [k, v] = String(sort).split(',').map(s => s.trim());
              return k ? { [k]: Number(v) || -1 } : { updatedAt: -1 };
            })();
      } catch (_) {}
    }

    const [data, total] = await Promise.all([
      User.find(filter)
        .select('_id username email role department')
        .sort(sortObj)
        .skip((p - 1) * l)
        .limit(l)
        .lean(),
      User.countDocuments(filter),
    ]);

    const processedData = data.map(u => ({
      ...u,
      canEditDepartment: u.role !== 'customer', // customer = เปลี่ยนไม่ได้
      department: u.role === 'customer' ? null : (u.department ?? null), // บังคับว่างเมื่อเป็น customer
    }))

    res.json({ data: processedData, total, page: p, limit: l });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/users/:id/role - Update user role (admin only)
//FIXME: เพิ่ม logging
router.patch('/:id/role', Authenticate, isAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!role) return res.status(400).json({ message: 'role is required' });

    // ป้องกันการลดตำแหน่งแอดมินคนสุดท้าย
    const target = await User.findById(req.params.id).select('_id role');
    if (!target) return res.status(404).json({ message: 'User not found' });
    const oldRole = target.role; // เก็บ role เดิมไว้
    if (target.role === 'admin' && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin', _id: { $ne: target._id } });
      if (adminCount === 0) {
        return res.status(400).json({ message: 'Cannot demote the last admin' });
      }
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('_id username email role department');

    await logAudit({
      action: 'user.role_updated',
      actor: actorFromReq(req),
      target: { userId: target._id },
      from: oldRole,
      to: updated.role,
      reason: req.body?.reason || null,
      meta: null,
      ...ctxFromReq(req),
    });
    return res.json({ user: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/:id/department', Authenticate, isAdmin, async (req, res) => {
  try {
    const { department } = req.body;
    const target = await User.findById(req.params.id).select('_id role');
    if (!target) return res.status(404).json({ message: 'User not found' });

    if (!department) return res.status(400).json({ message: 'department is required' });

    if (target.role === 'customer') {
     return res.status(400).json({
      message : 'Cannot change department of customer user',
      user : {
        _id: target._id,
        role: target.role,
        department: null, // customer ไม่มีแผนก
        canEditDepartment: false // customer ไม่สามารถเปลี่ยนแผนกได้
      }
     });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { department },
      { new: true }
    ).select('_id username email role department').lean();

    return res.json({
      user : {
        ...updated,
        canEditDepartment: updated.role !== 'customer'
      }
    })
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
