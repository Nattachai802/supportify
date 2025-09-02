const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

const User = require('../models/User');
const InvalidToken = require('../models/InvalidToken');

//POST /auth/signup - Register a new user
router.post('/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const existingUser = await User.findOne({email});
        if (existingUser)
            return res.status(400).json({ message: 'User already exists' });

        const newUser = new User({
            username,
            email,
            password
        });

        await newUser.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /auth/login - Authenticate user and return JWT
router.post('/login', async (req, res) => {
    try {
        const { email, password} = req.body;
        // Find user by email
        const user = await User.findOne({email});
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        // Check password
        const isMatch = await bcrypt.compare(password , user.password);
        if (!isMatch){
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Create and sign JWT
        const token = jwt.sign({
            id : user._id,
            username: user.username,
            role: user.role
        }, process.env.JWT_SECRET , {expiresIn : '1h'});

        res.status(200).json({
            token,
            user: {
                id: user._id, username: user.username, role: user.role
            }
        });}
        catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});


// POST /auth/forgot-password - Handle password reset request
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email});
        if (!user) {
            return res.status(400).json({ message: 'User not found' })
        };
        // Generate reset token
        const token = crypto.randomBytes(32).toString('hex');
        user.resetToken = token;
        user.resetTokenExpiration = Date.now() + 1000 * 60 *15; // 15 minutes
        await user.save();

        const transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
        await transporter.sendMail({
            to: user.email,
            from: process.env.EMAIL_USER,
            subject: 'Password Reset',
            html: `<p>You requested a password reset</p>
                   <p>Click this <a href="http://localhost:${process.env.PORT}/reset-password/${token}">link</a> to set a new password.</p>`
        });
        res.status(200).json({ message: 'Password reset link sent to email' });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /auth/reset-password - Handle password reset
router.post('/reset-password/:token', async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const user = await User.findOne({ resetToken: token, tokenExpiry: { $gt: Date.now() } });
  if (!user) return res.status(400).json({ message: 'Token ไม่ถูกต้องหรือหมดอายุ' });

  user.password = password; // bcrypt จะ hash ให้อยู่แล้ว (ถ้าใช้ .pre('save'))
  user.resetToken = undefined;
  user.tokenExpiry = undefined;
  await user.save();

  res.json({ message: 'รีเซ็ตรหัสผ่านสำเร็จแล้ว' });
});

// POST /auth/logout - Logout user and blacklist token
router.post('/logout', async (req, res) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(400).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    await InvalidToken.create({ token });
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
