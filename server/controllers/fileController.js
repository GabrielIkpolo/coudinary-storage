import { PrismaClient } from '@prisma/client';
import { saveLocal } from '../util/localStorage.js'
import { saveCloudinary, saveCloudinaryFromPath } from '../util/cloudinaryStorage.js';
import { cloudinary } from '../util/cloudinary.js';

const prisma = new PrismaClient();

const buildAbsoluteLocalUrl = (req, filename) => {
  const base = process.env.SERVER_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
  return `${base}/uploads/${filename}`;
};

export const uploadFile = async (req, res, next) => {
  try {
    const STORAGE_TYPE = (process.env.STORAGE_TYPE || 'local').toLowerCase();
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    let stored;
    if (STORAGE_TYPE === 'cloudinary') {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        return res.status(500).json({ error: 'Cloudinary credentials missing in .env' });
      }
      // If using memoryStorage (recommended)
      if (req.file.buffer) {
        stored = await saveCloudinary(req.file);
      } else if (req.file.path) {
        // If you decided to keep diskStorage for all
        stored = await saveCloudinaryFromPath(req.file.path);
      } else {
        throw new Error('Missing file buffer/path for Cloudinary');
      }
    } else if (STORAGE_TYPE === 'local') {
      // Ensure absolute URL for client display
      const url = buildAbsoluteLocalUrl(req, req.file.filename);
      stored = { url, type: 'local', providerId: req.file.filename };
    } else {
      return res.status(400).json({ error: 'Invalid STORAGE_TYPE. Use "local" or "cloudinary"' });
    }

    const record = await prisma.file.create({
      data: {
        filename: req.file.originalname,
        url: stored.url,
        type: stored.type,
        providerId: stored.providerId,
        uploadedAt: new Date(),
      },
    });

    res.status(201).json({
      message: `File uploaded to ${stored.type}`,
      file: record,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllFiles = async (req, res, next) => {
  try {
    const files = await prisma.file.findMany({ orderBy: { uploadedAt: 'desc' } });
    res.json(files);
  } catch (err) {
    next(err);
  }
};


export const deleteAFile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) return res.status(404).json({ error: 'File not found' });

    if (file.type === 'local' && file.providerId) {
      const filePath = path.join(process.cwd(), 'file-storage', file.providerId);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    if (file.type === 'cloudinary' && file.providerId) {
      await cloudinary.uploader.destroy(file.providerId);
    }

    await prisma.file.delete({ where: { id } });
    res.json({ message: 'File deleted successfully' });
  } catch (err) {
    next(err);
  }
};
