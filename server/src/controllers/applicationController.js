import fs from 'fs/promises';
import path from 'path';
import Application from '../models/Application.js';
import Job from '../models/Jobs.js';
import { sendApplicationStatusEmail } from '../utils/mailer.js';

const cleanupUploadedFile = async (file) => {
  if (!file?.path) return;
  try {
    await fs.unlink(file.path);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('Failed to remove uploaded resume:', err.message);
    }
  }
};

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

// @desc    Submit a job application
// @route   POST /api/applications
// @access  Public
export const submitApplication = async (req, res, next) => {
  try {
    const jobId = req.body.job || req.body.jobId;
    const fullName = (req.body.fullName || req.body.applicantName || '').trim();
    const email = (req.body.email || req.body.applicantEmail || '').trim();
    const phone = req.body.phone?.trim();
    const coverLetter = req.body.coverLetter?.trim();
    const rawResumeUrl = req.body.resumeUrl?.trim();

    if (!jobId) {
      await cleanupUploadedFile(req.file);
      return res.status(400).json({ message: 'Job ID is required' });
    }

    if (!fullName || !email) {
      await cleanupUploadedFile(req.file);
      return res.status(400).json({ message: 'Full name and email are required' });
    }

    if (!req.file && !rawResumeUrl) {
      return res
        .status(400)
        .json({ message: 'Please upload a resume file or provide a resume link' });
    }

    if (rawResumeUrl && !isValidHttpUrl(rawResumeUrl)) {
      await cleanupUploadedFile(req.file);
      return res.status(400).json({ message: 'Resume link must be a valid HTTP or HTTPS URL' });
    }

    const existingJob = await Job.findById(jobId);
    if (!existingJob) {
      await cleanupUploadedFile(req.file);
      return res.status(404).json({ message: 'Job posting not found' });
    }

    if (
      existingJob.isOpen === false ||
      (existingJob.status && existingJob.status !== 'open')
    ) {
      await cleanupUploadedFile(req.file);
      return res
        .status(400)
        .json({ message: 'This job is no longer accepting applications' });
    }

    const resumeFile = req.file
      ? {
          originalName: req.file.originalname,
          storedName: req.file.filename,
          mimeType: req.file.mimetype,
          size: req.file.size,
          path: path.relative(process.cwd(), req.file.path),
        }
      : undefined;

    const application = await Application.create({
      job: jobId,
      fullName,
      email,
      phone,
      coverLetter,
      resumeUrl: rawResumeUrl || undefined,
      resumeFile,
    });

    return res.status(201).json(application);
  } catch (error) {
    await cleanupUploadedFile(req.file);
    return next(error);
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

    return res.status(200).json(applications);
  } catch (error) {
    return next(error);
  }
};

// @desc    Update application status or HR notes
// @route   PATCH /api/applications/:id
// @access  Private (admin, hr)
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;

    const existing = await Application.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const previousStatus = existing.status;
    const updates = {};
    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = notes;

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('job', 'title department status');

    const statusChanged =
      status !== undefined &&
      application.status !== previousStatus &&
      application.status !== 'pending';

    let emailSent = false;
    let emailError = null;

    if (statusChanged && application.email) {
      try {
        const result = await sendApplicationStatusEmail({
          to: application.email,
          applicantName: application.fullName,
          jobTitle: application.job?.title,
          status: application.status,
        });
        emailSent = Boolean(result?.sent);
      } catch (err) {
        emailError = err.message || 'Failed to send status notification email';
        console.error('Failed to send application status email:', err);
      }
    }

    return res.status(200).json({
      ...application.toObject(),
      emailSent,
      emailError,
    });
  } catch (error) {
    return next(error);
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

    if (application.resumeFile?.path) {
      await cleanupUploadedFile({ path: path.resolve(process.cwd(), application.resumeFile.path) });
    }

    return res.status(200).json({ message: 'Application deleted successfully' });
  } catch (error) {
    return next(error);
  }
};
// @desc    Download an uploaded resume file
// @route   GET /api/applications/:id/resume
// @access  Private (admin, hr)
export const downloadResume = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application || !application.resumeFile?.path) {
      return res.status(404).json({ message: 'Resume file not found' });
    }

    const uploadsRoot = path.resolve(process.cwd(), 'uploads/resumes');
    const filePath = path.resolve(process.cwd(), application.resumeFile.path);

    // Prevent path traversal attacks
    if (!filePath.startsWith(uploadsRoot + path.sep)) {
      return res.status(403).json({ message: 'Invalid file path' });
    }

    return res.download(filePath, application.resumeFile.originalName);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return res.status(404).json({ message: 'Resume file missing on server' });
    }
    return next(error);
  }
};