require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const targetEmail = process.argv[2] || 'sainsoumajit@gmail.com';

const run = async () => {
  try {
    await connectDB();
    const updated = await User.findOneAndUpdate(
      { email: targetEmail.toLowerCase().trim() },
      { role: 'Admin' },
      { new: true }
    );

    if (!updated) {
      console.log(`No user found with email: ${targetEmail}`);
    } else {
      console.log(`Promoted ${updated.email} (${updated.name}) to role: ${updated.role}`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Failed to promote user:', err.message);
    process.exit(1);
  }
};

run();