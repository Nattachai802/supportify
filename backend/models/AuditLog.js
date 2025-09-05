// models/AuditLog.js
const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true, index: true }, // ex: 'ticket.status_changed', 'user.role_updated'

    actor: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      username: { type: String },
      role: { type: String, enum: ['customer','agent','admin'] }
    },

    target: {
      ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', index: true, default: null },
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, default: null }
    },

    from: { type: mongoose.Schema.Types.Mixed, default: null },
    to: { type: mongoose.Schema.Types.Mixed, default: null },

    reason: { type: String, default: null, maxlength: 1000 },

    meta: { type: mongoose.Schema.Types.Mixed, default: null },

    ip: { type: String, default: null },
    userAgent: { type: String, default: null },

  },
  { timestamps: { createdAt: 'at', updatedAt: false } }
);

AuditLogSchema.index({ 'target.ticketId': 1, at: -1 });
AuditLogSchema.index({ 'actor.id': 1, at: -1 });

if (process.env.AUDIT_TTL_DAYS) {
  AuditLogSchema.index(
    { at: 1 },
    { expireAfterSeconds: Number(process.env.AUDIT_TTL_DAYS) * 24 * 60 * 60 }
  );
}

module.exports = mongoose.model('AuditLog', AuditLogSchema);
