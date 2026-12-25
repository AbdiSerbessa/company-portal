import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env regardless of current working directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const [, , name, email, password, role] = process.argv;

if (!name || !email || !password || !role) {
  console.error(
    'Usage: node src/seed/createUser.js "Name" email@example.com Password123! editor|hr|admin'
  );
  process.exit(1);
}

const allowedRoles = ['admin', 'editor', 'hr'];
if (!allowedRoles.includes(role)) {
  console.error(`Role must be one of: ${allowedRoles.join(', ')}`);
  process.exit(1);
}

const mongoUri =
  process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL;

if (!mongoUri) {
  console.error('Missing MongoDB URI in server/.env (expected MONGO_URI).');
  process.exit(1);
}

await mongoose.connect(mongoUri);

const normalizedEmail = email.toLowerCase().trim();
const existing = await User.findOne({ email: normalizedEmail });

if (existing) {
  existing.name = name.trim();
  existing.password = password; // triggers User pre('save') bcrypt hash
  existing.role = role;
  existing.isActive = true;
  await existing.save();
  console.log(`Updated user: ${existing.email} (${existing.role})`);
} else {
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role,
    isActive: true,
  });
  console.log(`Created user: ${user.email} (${user.role})`);
}

await mongoose.disconnect();