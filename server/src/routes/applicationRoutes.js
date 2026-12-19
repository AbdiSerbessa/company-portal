import express from 'express';
import {
  submitApplication,
  getApplications,
  updateApplicationStatus,
  deleteApplication,
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .post(submitApplication)
  .get(protect, authorize('admin', 'hr'), getApplications);

router
  .route('/:id')
  .patch(protect, authorize('admin', 'hr'), updateApplicationStatus)
  .delete(protect, authorize('admin', 'hr'), deleteApplication);

export default router;