const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const uploadDir = path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const allowed = new Map([
  ['application/pdf', '.pdf'],
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp'],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${allowed.get(file.mimetype) || '.bin'}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const validExt = ['.pdf', '.png', '.jpg', '.jpeg', '.webp'].includes(ext);
    if (allowed.has(file.mimetype) && validExt) return cb(null, true);
    const error = new Error('Only PDF, PNG, JPEG, and WebP files are allowed.');
    error.status = 400;
    cb(error);
  },
});

function createUpload({ allowedMimetypes, message }) {
  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const expectedExt = allowed.get(file.mimetype);
      const validExtension = expectedExt && (ext === expectedExt || (file.mimetype === 'image/jpeg' && ext === '.jpeg'));
      if (allowedMimetypes.includes(file.mimetype) && validExtension) return cb(null, true);
      const error = new Error(message);
      error.status = 400;
      cb(error);
    },
  });
}

const resumeUpload = createUpload({
  allowedMimetypes: ['application/pdf'],
  message: 'Resume files must be PDF documents.',
});
const portfolioUpload = createUpload({
  allowedMimetypes: ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'],
  message: 'Portfolio files must be PDF, PNG, JPEG, or WebP files.',
});

module.exports = { upload, resumeUpload, portfolioUpload, uploadDir };
