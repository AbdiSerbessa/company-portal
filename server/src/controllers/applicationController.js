import Application from '../models/Application.js';
import Job from '../models/Jobs.js';

// @desc    Submit a job application
// @route   POST /api/applications
// @access  Public
export const submitApplication = async (req, res, next) => {
  try {
    const jobId = req.body.job || req.body.jobId;
    const fullName = req.body.fullName || req.body.applicantName;
    const email = req.body.email || req.body.applicantEmail;
    const { phone, coverLetter, resumeUrl } = req.body;

    if (!jobId) {
      return res.status(400).json({ message: 'Job ID is required' });
    }

    const existingJob = await Job.findById(jobId);
    if (!existingJob) {
      return res.status(404).json({ message: 'Job posting not found' });
    }

    if (
      existingJob.isOpen === false ||
      (existingJob.status && existingJob.status !== 'open')
    ) {
      return res
        .status(400)
        .json({ message: 'This job is no longer accepting applications' });
    }

    const application = await Application.create({
      job: jobId,
      fullName,
      email,
      phone,
      coverLetter,
      resumeUrl,
    });

    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications (filter optionally by job or status)
// @route   GET /api/applications?job=<id>&status=pending
// @access  Private (admin, hr)
export const getApplications = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.job) filter.job = req.query.job;
    if (req.query.status) filter.status = req.query.status;

    const applications = await Application.find(filter)
      .sort({ createdAt: -1 })
      .populate('job', 'title department status');

    res.status(200).json(applications);
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status or HR notes
// @route   PATCH /api/applications/:id
// @access  Private (admin, hr)
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const updates = {};
    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = notes;

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('job', 'title department status');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.status(200).json(application);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an application
// @route   DELETE /api/applications/:id
// @access  Private (admin, hr)
export const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.status(200).json({ message: 'Application deleted successfully' });
  } catch (error) {
    next(error);
  }
};