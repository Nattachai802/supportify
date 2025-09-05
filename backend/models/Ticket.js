const mongoose = require('mongoose'); 


const AttachmentSchema = new mongoose.Schema({
  name: {type: String, required: true},
  url : {type: String, required: true},
  mimeType: { type: String, required: true },
  size: { type: Number, required: true }         // bytes
}, { _id: false });

const StatusHistorySchema = new mongoose.Schema({
  from : { type: String, enum: ['open','in_progress','closed'], required : true },
  to :   { type: String, enum: ['open','in_progress','closed'], required: true },
  by :   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  at :   { type: Date, default: Date.now },
  reason : { type: String }
}, { _id: false });

const ticketSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, enum: ['open', 'in_progress', 'closed'], default: 'open' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  closingReason : { type: String, default: null },
  statusHistory : { type: [StatusHistorySchema], default: [] },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  comments: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    comment: { type: String, required: true },
    attachments: { type: [AttachmentSchema], default: [] },
    createdAt: { type: Date, default: Date.now }
  }],
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  department: { 
    type: String, 
    enum: ['technical', 'billing', 'sales', 'support', 'other'], 
    default: 'support' 
  },
});

ticketSchema.index({ updatedAt: -1 }); // สำหรับการเรียงลำดับตามวันที่อัปเดต
ticketSchema.index({ status: 1, department: 1, priority: 1 });
ticketSchema.index({ title: 'text', description: 'text', 'comments.comment': 'text' });
module.exports = mongoose.model('Ticket', ticketSchema);