import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDir = path.join(process.cwd(), 'file-storage');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, filename);
  },
});

const memoryStorage = multer.memoryStorage();

// Basic file type filter: images + pdfs (tweak as needed)
const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(Object.assign(new Error('Unsupported file type'), { status: 400 }));
};

const limits = { fileSize: 10 * 1024 * 1024 }; // 10MB

export const makeUploader = (storageType) =>
  multer({
    storage: storageType === 'cloudinary' ? memoryStorage : diskStorage,
    fileFilter,
    limits,
  });