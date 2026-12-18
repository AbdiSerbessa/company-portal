import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

const seedAdmin = async () => {
  const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Missing MONGODB_URI, ADMIN_EMAIL, or ADMIN_PASSWORD in .env');
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI);

    const normalizedEmail = ADMIN_EMAIL.toLowerCase().trim();
    const existingAdmin = await User.findOne({ email: normalizedEmail });

    if (existingAdmin) {
      console.log(`Admin already exists: ${normalizedEmail}`);
      return;
    }

    const admin = await User.create({
      name: ADMIN_NAME || 'Super Admin',
      email: normalizedEmail,
      password: ADMIN_PASSWORD,
      role: 'admin',
      isActive: true,
    });

    console.log(`Admin created: ${admin.email} (${admin.role})`);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedAdmin();