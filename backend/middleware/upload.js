const fs = require('fs');
const path = require('path');
const multer = require('multer');
const mime = require('mime-types'); 

const ALLOW = new Set([
  // รูป
  'image/png', 'image/jpeg', 'image/webp', 'image/gif',
  // เอกสารพื้นฐาน
  'application/pdf', 'text/plain'
]);
const MAX_MB = Number(process.env.MAX_FILE_SIZE_MB || 10);
const MAX_BYTES = MAX_MB * 1024 * 1024;

// โฟลเดอร์ตาม ticketId: uploads/<ticketId>/
function makeStorage(uploadRoot) {
  return multer.diskStorage({ 
    destination: (req, file, cb) => { 
      const ticketId = req.params.id;
      const dir = path.join(process.cwd(), uploadRoot, ticketId);
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = mime.extension(file.mimetype) || 'bin';
      const safeBase = (file.originalname || 'file').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
      const stamp = Date.now() + '-' + Math.random().toString(36).slice(2, 7);
      cb(null, `${stamp}-${safeBase}.${ext}`);
    }
  });
}

function fileFilter(_req, file, cb) {
  if (!ALLOW.has(file.mimetype)) {
    return cb(new Error('File type not allowed: ' + file.mimetype));
  }
  cb(null, true);
}

function buildUploader() {
  const uploadRoot = process.env.UPLOAD_DIR || 'uploads';
  return multer({
    storage: makeStorage(uploadRoot),
    fileFilter,
    limits: { fileSize: MAX_BYTES, files: 10 } // สูงสุด 10 ไฟล์ต่อครั้ง
  });
}

module.exports = { buildUploader, ALLOW, MAX_MB };
