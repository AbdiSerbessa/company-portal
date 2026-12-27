import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import {
  submitApplication,
  getApplications,
  updateApplicationStatus,
  deleteApplication,
  downloadResume,
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

const uploadDir = path.resolve('uploads/resumes');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

const allowedMimeTypes = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const uploadResume = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (allowedMimeTypes.has(file.mimetype)) {
      return cb(null, true);
    }
    cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
  },
});

// Allows both multipart/form-data (with `resume` file) and application/json (link-only)
const optionalResumeUpload = (req, res, next) => {
  if (!req.is('multipart/form-data')) {
    return next();
  }

  uploadResume.single('resume')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: err.message });
    }
    if (err) {
      return res.status(400).json({ message: err.message || 'Invalid resume upload' });
    }
    return next();
  });
};

router
  .route('/')
  .post(optionalResumeUpload, submitApplication)
  .get(protect, authorize('admin', 'hr'), getApplications);

router
  .route('/:id')
  .patch(protect, authorize('admin', 'hr'), updateApplicationStatus)
  .delete(protect, authorize('admin', 'hr'), deleteApplication);
  router.get(
  '/:id/resume',
  protect,
  authorize('admin', 'hr'),
  downloadResume
);

export default router;