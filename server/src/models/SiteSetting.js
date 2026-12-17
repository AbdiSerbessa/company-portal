import mongoose from 'mongoose';

const siteSettingSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      default: 'Company Portal',
    },
    tagline: {
      type: String,
      trim: true,
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    contactPhone: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    socials: {
      website: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      facebook: { type: String, trim: true, default: '' },
      telegram: { type: String, trim: true, default: '' },
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('SiteSetting', siteSettingSchema);