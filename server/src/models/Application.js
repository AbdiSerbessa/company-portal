import mongoose from 'mongoose';

const resumeFileSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true, trim: true },
    storedName: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true, trim: true },
    size: { type: Number, required: true },
    path: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    coverLetter: {
      type: String,
      trim: true,
      default: '',
    },
    resumeUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator(value) {
          if (!value) return true;
          return /^https?:\/\/.+/i.test(value);
        },
        message: 'Resume URL must be a valid HTTP or HTTPS URL',
      },
    },
    resumeFile: {
      type: resumeFileSchema,
      default: undefined,
    },
    status: {
      type: String,
      enum: ['pending', 'reviewing', 'shortlisted', 'rejected', 'hired'],
      default: 'pending',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

applicationSchema.pre('validate', function () {
  const hasUrl = Boolean(this.resumeUrl && this.resumeUrl.trim());
  const hasFile = Boolean(this.resumeFile && this.resumeFile.storedName);

  if (!hasUrl && !hasFile) {
    this.invalidate(
      'resumeUrl',
      'Please upload a resume file or provide a resume URL'
    );
  }
});

export default mongoose.model('Application', applicationSchema);