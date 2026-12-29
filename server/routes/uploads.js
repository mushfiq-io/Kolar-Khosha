import { Router } from 'express';
import multer from 'multer';
import { db } from '../db.js';
import { asyncHandler, ApiError } from '../lib/http.js';
import { requireAuth } from '../middleware/auth.js';
import { storage } from '../storage.js';
import { normalizeHex } from '../../shared/colorTheory.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Number(process.env.MAX_UPLOAD_MB || 5) * 1024 * 1024 },
});

router.post('/', requireAuth, upload.single('photo'), asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose a photo of your clothing item first.');
  const dominantHex = normalizeHex(req.body.dominantHex || '');
  const saved = await storage.put(req.file.buffer, req.file.originalname, req.file.mimetype);
  db.prepare('INSERT INTO uploads (user_id, url, storage_key, dominant_hex) VALUES (?, ?, ?, ?)')
    .run(req.user.id, saved.url, saved.key, dominantHex);
  res.status(201).json({ upload: { ...saved, dominantHex } });
}));

export default router;
