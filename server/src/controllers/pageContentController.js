import PageContent from '../models/PageContent.js';

// @desc    Get all published page content (optionally filter by section)
// @route   GET /api/pages?section=about
// @access  Public
export const getPages = async (req, res, next) => {
  try {
    const filter = { isPublished: true };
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
    const { slug, title, subtitle, body, section, isPublished } = req.body;

    const existing = await PageContent.findOne({
      slug: slug?.toLowerCase().trim(),
    });
    if (existing) {
      return res.status(409).json({ message: 'A page with this slug already exists' });
    }

    const page = await PageContent.create({
      slug,
      title,
      subtitle,
      body,
      section,
      isPublished,
      updatedBy: req.user._id,
    });

    res.status(201).json(page);
  } catch (error) {
    next(error);
  }
};

// @desc    Update page content by slug
// @route   PUT /api/pages/:slug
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

    const page = await PageContent.findOneAndUpdate(
      { slug: req.params.slug.toLowerCase().trim() },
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

// @desc    Delete page content by slug
// @route   DELETE /api/pages/:slug
// @access  Private (admin, editor)
export const deletePage = async (req, res, next) => {
  try {
    const page = await PageContent.findOneAndDelete({
      slug: req.params.slug.toLowerCase().trim(),
    });

    if (!page) {
      return res.status(404).json({ message: 'Page content not found' });
    }

    res.status(200).json({ message: 'Page content deleted successfully' });
  } catch (error) {
    next(error);
  }
};