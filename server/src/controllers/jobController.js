import Job from '../models/Jobs.js';

// @desc    Get all open jobs (public), or all jobs for admin/hr with ?all=true
// @route   GET /api/jobs
// @access  Public
export const getJobs = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.department) {
      filter.department = req.query.department;
    }

    if (req.query.status === 'open') {
      filter.isOpen = true;
    } else if (req.query.status === 'closed') {
      filter.isOpen = false;
    } else if (req.query.isOpen !== undefined) {
      filter.isOpen = req.query.isOpen === 'true';
    } else if (!req.query.all) {
      filter.isOpen = true;
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.status(200).json(job);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (admin, hr)
export const createJob = async (req, res, next) => {
  try {
    const { status, isOpen, type, employmentType, ...rest } = req.body;

    const resolvedIsOpen =
      typeof isOpen === 'boolean'
        ? isOpen
        : status
          ? status === 'open'
          : true;

    const normalizedType = (employmentType || type || 'full-time').toLowerCase();

    const job = await Job.create({
      ...rest,
      employmentType: normalizedType,
      isOpen: resolvedIsOpen,
      createdBy: req.user._id,
    });

    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job posting
// @route   PUT /api/jobs/:id
// @access  Private (admin, hr)
export const updateJob = async (req, res, next) => {
  try {
    const { status, isOpen, type, employmentType, ...rest } = req.body;
    const updates = { ...rest };

    if (typeof isOpen === 'boolean') {
      updates.isOpen = isOpen;
    } else if (status) {
      updates.isOpen = status === 'open';
    }

    if (employmentType || type) {
      updates.employmentType = (employmentType || type).toLowerCase();
    }

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.status(200).json(job);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job posting
// @route   DELETE /api/jobs/:id
// @access  Private (admin, hr)
export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.status(200).json({ message: 'Job deleted successfully' });
  } catch (error) {
    next(error);
  }
};