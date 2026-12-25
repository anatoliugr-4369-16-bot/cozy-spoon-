// Creates the admin, or resets the password if the admin already exists.
// Reads ADMIN_USERNAME and ADMIN_PASSWORD from restaurant-backend/.env
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const Admin = require('./Admin');

async function createAdmin() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || '';

  if (password.length < 12) {
    console.error('Set ADMIN_PASSWORD (at least 12 characters) in .env first');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant');

    const admin = (await Admin.findOne({ username })) || new Admin({ username });
    const existed = !admin.isNew;
    admin.password = password; // hashed by the pre-save hook
    if (existed) admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    await admin.save();

    console.log(existed ? `Password reset for "${username}"` : `Admin "${username}" created`);
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error.message);
    process.exit(1);
  }
}

createAdmin();
