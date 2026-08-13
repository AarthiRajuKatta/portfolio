import path from 'path';
import multer from 'multer';
import { Router } from 'express';
import { requireAdmin } from '../adminLogin/adminLogin.middleware.js';
import {
  PROJECTS_IMAGES_DIR,
  ensureProjectsImagesDir,
  listPublic,
  getPublicBySlug,
  listAdmin,
  updateSettings,
  createProject,
  updateProject,
  deleteProject,
  uploadProjectImages,
} from './featuredProjects.controller.js';

ensureProjectsImagesDir();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureProjectsImagesDir();
    cb(null, PROJECTS_IMAGES_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safe = String(path.basename(file.originalname || 'image', ext))
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 60);
    cb(null, `${Date.now()}-${safe}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (allowed.includes(file.mimetype) || ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
      cb(null, true);
      return;
    }
    cb(new Error('Only JPG, PNG, WEBP, or GIF images are allowed'));
  },
});

export const featuredProjectsPublicRoutes = Router();
featuredProjectsPublicRoutes.get('/', listPublic);
featuredProjectsPublicRoutes.get('/:slug', getPublicBySlug);

export const featuredProjectsAdminRoutes = Router();
featuredProjectsAdminRoutes.use(requireAdmin);
featuredProjectsAdminRoutes.get('/', listAdmin);
featuredProjectsAdminRoutes.put('/settings', updateSettings);
featuredProjectsAdminRoutes.post('/images', upload.array('images', 12), uploadProjectImages);
featuredProjectsAdminRoutes.post('/', createProject);
featuredProjectsAdminRoutes.put('/:id', updateProject);
featuredProjectsAdminRoutes.delete('/:id', deleteProject);
