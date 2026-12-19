import express from 'express';
import {
  getPages,
  getPageBySlug,
  createPage,
  updatePage,
  deletePage,
} from '../controllers/pageContentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(getPages)
  .post(protect, authorize('admin', 'editor'), createPage);

router
  .route('/:slug')
  .get(getPageBySlug)
  .put(protect, authorize('admin', 'editor'), updatePage)
  .delete(protect, authorize('admin', 'editor'), deletePage);

export default router;