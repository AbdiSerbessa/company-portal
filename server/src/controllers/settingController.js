import SiteSetting from '../models/SiteSetting.js';

// @desc    Get site settings (creates default document if none exists)
// @route   GET /api/settings
// @access  Public
export const getSettings = async (req, res, next) => {
  try {
    let settings = await SiteSetting.findOne();

    if (!settings) {
      settings = await SiteSetting.create({});
    }

    res.status(200).json(settings);
  } catch (error) {
    next(error);
  }
};

// @desc    Update site settings
// @route   PUT /api/settings
// @access  Private (admin only)
export const updateSettings = async (req, res, next) => {
  try {
    const allowedFields = [
      'companyName',
      'tagline',
      'contactEmail',
      'contactPhone',
      'address',
      'socials',
      'maintenanceMode',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const settings = await SiteSetting.findOneAndUpdate(
      {},
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json(settings);
  } catch (error) {
    next(error);
  }
};