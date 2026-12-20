import express from 'express';
import {
  createInquiry,
  getInquiries,
  updateInquiryStatus,
  deleteInquiry,
} from '../controllers/contactInquiryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .post(createInquiry)
  .get(protect, authorize('admin', 'editor'), getInquiries);

router
  .route('/:id')
  .patch(protect, authorize('admin', 'editor'), updateInquiryStatus)
  .delete(protect, authorize('admin', 'editor'), deleteInquiry);

export default router;