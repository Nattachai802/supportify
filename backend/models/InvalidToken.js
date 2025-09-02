const mongoose = require('mongoose');

const invalidTokenSchema = new mongoose.Schema({
  token: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: '1h' }, // Token จะถูกลบอัตโนมัติหลัง 1 ชั่วโมง
});

module.exports = mongoose.model('InvalidToken', invalidTokenSchema);