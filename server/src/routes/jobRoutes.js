import express from 'express';
import {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(getJobs)
  .post(protect, authorize('admin', 'hr'), createJob);

router
  .route('/:id')
  .get(getJobById)
  .put(protect, authorize('admin', 'hr'), updateJob)
  .delete(protect, authorize('admin', 'hr'), deleteJob);

export default router;