import path from 'path';
import multer from 'multer';
import { Router } from 'express';
import { requireAdmin } from '../adminLogin/adminLogin.middleware.js';
import {
  getPublicAbout,
  getAdminAbout,
  updateAbout,
  uploadResume,
  clearResume,
} from './aboutControl.controller.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (allowed.includes(file.mimetype) || ['.pdf', '.doc', '.docx'].includes(ext)) {
      cb(null, true);
      return;
    }
    cb(new Error('Only PDF or Word resumes are allowed'));
  },
});

export const aboutPublicRoutes = Router();
aboutPublicRoutes.get('/', getPublicAbout);

export const aboutAdminRoutes = Router();
aboutAdminRoutes.use(requireAdmin);
aboutAdminRoutes.get('/', getAdminAbout);
aboutAdminRoutes.put('/', updateAbout);
aboutAdminRoutes.post('/resume', upload.single('resume'), uploadResume);
aboutAdminRoutes.delete('/resume', clearResume);
