import { Router } from 'express';
import { uploadFile, getAllFiles } from '../controllers/fileController.js';
import { makeUploader } from '../middleware/fileUpload.js';

const router = Router();
const STORAGE_TYPE = (process.env.STORAGE_TYPE || 'local').toLowerCase();

router.post('/upload', makeUploader(STORAGE_TYPE).single('file'), uploadFile);
router.get('/files', getAllFiles);

export default router;