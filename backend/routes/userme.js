// routes/users.me.js
const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const Authenticate = require('../middleware/auth'); 
const User = require('../models/User');

// GET /api/me - เอาข้อมูลตนเอง
router.get('/me', Authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).lean();
    if (!user) return res.status(404).json({ message: 'User not found' });

    // ซ่อน field sensitive
    const { password, resetToken, resetTokenExpiresAt, ...safe } = user;
    res.json(safe);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/me - แก้โปรไฟล์ตนเอง (จำกัดฟิลด์)
router.patch('/me', Authenticate, async (req, res) => {
  try {
    const { username, department, avatarUrl, email } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // ปรับได้เฉพาะฟิลด์ที่อนุญาต
    if (typeof username === 'string' && username.trim()) user.username = username.trim();
    if (typeof avatarUrl === 'string') user.avatarUrl = avatarUrl;

    // ตรวจสอบและอัปเดตอีเมล
    if (typeof email === 'string' && email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // ตรวจสอบรูปแบบอีเมล
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
      }
      user.email = email.trim();
    }

    // นโยบาย department:
    if (user.role === 'customer') {
      user.department = null; // บังคับเป็น null เสมอ
    } else if (department) {
      const allowed = ['support', 'technical', 'billing', 'sales', 'other'];
      if (!allowed.includes(department)) {
        return res.status(400).json({ message: 'Invalid department' });
      }
      user.department = department;
    }

    await user.save();
    const { password, resetToken, resetTokenExpiresAt, ...safe } = user.toObject();
    res.json(safe);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/me/password - เปลี่ยนรหัสผ่าน
router.patch('/me/password', Authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'currentPassword and newPassword are required' });
    }
    if (String(newPassword).length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) return res.status(400).json({ message: 'Current password is incorrect' });

    user.password = newPassword; // ใช้ pre('save') hash รหัสผ่าน
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
