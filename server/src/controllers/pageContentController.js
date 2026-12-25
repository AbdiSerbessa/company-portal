import mongoose from 'mongoose';
import PageContent from '../models/PageContent.js';

const buildPageFilter = (param) => {
  const clean = param.trim();
  if (mongoose.Types.ObjectId.isValid(clean)) {
    return { _id: clean };
  }
  return { slug: clean.toLowerCase() };
};

// @desc    Get published page content (or all pages for admin/editor with ?all=true)
// @route   GET /api/pages?section=about&all=true
// @access  Public (all=true shows drafts)
export const getPages = async (req, res, next) => {
  try {
    const filter = {};
    if (!req.query.all) {
      filter.isPublished = true;
    }
    if (req.query.section) {
      filter.section = req.query.section;
    }

    const pages = await PageContent.find(filter)
      .sort({ updatedAt: -1 })
      .populate('updatedBy', 'name email role');

    res.status(200).json(pages);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single published page content by slug
// @route   GET /api/pages/:slug
// @access  Public
export const getPageBySlug = async (req, res, next) => {
  try {
    const page = await PageContent.findOne({
      slug: req.params.slug.toLowerCase().trim(),
      isPublished: true,
    }).populate('updatedBy', 'name email role');

    if (!page) {
      return res.status(404).json({ message: 'Page content not found' });
    }

    res.status(200).json(page);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new page content
// @route   POST /api/pages
// @access  Private (admin, editor)
export const createPage = async (req, res, next) => {
  try {
    const normalizedSlug = req.body.slug?.toLowerCase().trim();
    const bodyText = req.body.body ?? req.body.content;
    const { title, subtitle, section, isPublished } = req.body;

    const existing = await PageContent.findOne({ slug: normalizedSlug });
    if (existing) {
      return res.status(409).json({ message: 'A page with this slug already exists' });
    }

    const page = await PageContent.create({
      slug: normalizedSlug,
      title,
      subtitle,
      body: bodyText,
      section,
      isPublished: isPublished ?? true,
      updatedBy: req.user._id,
    });

    res.status(201).json(page);
  } catch (error) {
    next(error);
  }
};

// @desc    Update page content by ID or slug
// @route   PUT /api/pages/:idOrSlug
// @access  Private (admin, editor)
export const updatePage = async (req, res, next) => {
  try {
    const allowedFields = ['title', 'subtitle', 'body', 'section', 'isPublished'];
    const updates = { updatedBy: req.user._id };

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }
    if (updates.body === undefined && req.body.content !== undefined) {
      updates.body = req.body.content;
    }

    const idOrSlug = req.params.idOrSlug ?? req.params.slug ?? req.params.id;
    const page = await PageContent.findOneAndUpdate(
      buildPageFilter(idOrSlug),
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!page) {
      return res.status(404).json({ message: 'Page content not found' });
    }

    res.status(200).json(page);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete page content by ID or slug
// @route   DELETE /api/pages/:idOrSlug
// @access  Private (admin, editor)
export const deletePage = async (req, res, next) => {
  try {
    const idOrSlug = req.params.idOrSlug ?? req.params.slug ?? req.params.id;
    const page = await PageContent.findOneAndDelete(buildPageFilter(idOrSlug));

    if (!page) {
      return res.status(404).json({ message: 'Page content not found' });
    }

    res.status(200).json({ message: 'Page content deleted successfully' });
  } catch (error) {
    next(error);
  }
};