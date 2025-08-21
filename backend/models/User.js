const mongoose = require('mongoose'); 
const bcrypt = require('bcryptjs');

//ทำการสร้าง Schema สำหรับ User
const UserSchema = new mongoose.Schema({
  username : { type: String, required: true, unique: true },
  email    : { type: String, required: true, unique: true },
  password : { type: String, required: true },
  role     : { type: String, enum: ['customer','agent','admin'], default: 'customer' },
  department : {type: String, enum: ['technical', 'billing', 'sales', 'support', 'other'], default: 'support'},
  createdAt : { type: Date, default: Date.now },
  status   : { type: String, enum: ['active', 'inactive'], default: 'active' },
});


// Middleware to hash password before saving
UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next(); // Check if password is modified
    const salt = await bcrypt.genSalt(10); // Generate salt สำหรบการเข้ารหัส
    this.password = await bcrypt.hash(this.password, salt);
    next(); // Proceed to save the user

    if (this.role === "customer") {
      this.department = null;
    }
    next();
});

UserSchema.pre("findOneAndUpdate", function (next) {
  const update = this.getUpdate();

  if (update.role === "customer") {
    update.department = null;
  }

  if (update.role && update.role !== "customer" && update.department === undefined) {
    update.department = "support";
  }

  this.setUpdate(update);
  next();
});

module.exports = mongoose.model('User', UserSchema); // Export the User model