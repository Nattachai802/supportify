// utils/audit.js
const AuditLog = require('../models/AuditLog');

/**
 * บันทึก audit log
 * @param {Object} options ข้อมูลที่ต้องการบันทึก
 * @returns {Promise<Document>} ข้อมูล log ที่บันทึก
 */
const logAudit = async (options) => {
  try {
    const log = new AuditLog({
      action: options.action,
      actor: options.actor,
      target: options.target || {},
      from: options.from,
      to: options.to,
      reason: options.reason || null,
      meta: options.meta || null,
      ip: options.ip || null,
      userAgent: options.userAgent || null
    });
    
    return await log.save();
  } catch (error) {
    console.error('Failed to log audit:', error);
    return null;
  }
};

/**
 * สร้าง actor object จาก request
 * @param {Request} req Express request object
 * @returns {Object} Actor object
 */
const actorFromReq = (req) => {
  if (!req || !req.user) return null;
  
  return {
    id: req.user.id,
    username: req.user.username,
    role: req.user.role
  };
};

/**
 * ดึงข้อมูล context จาก request
 * @param {Request} req Express request object
 * @returns {Object} Context object (ip, userAgent)
 */
const ctxFromReq = (req) => {
  if (!req) return {};
  
  return {
    ip: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress,
    userAgent: req.headers['user-agent'] || null
  };
};

module.exports = {
  logAudit,
  actorFromReq,
  ctxFromReq
};
