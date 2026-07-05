const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mini_crm');
    
    const adminExists = await User.findOne({ email: 'admin@minicrm.com' });
    if (adminExists) {
      console.log('Admin user already exists');
      process.exit();
    }

    const admin = new User({
      email: 'admin@minicrm.com',
      password: 'password123'
    });

    await admin.save();
    console.log('Admin user seeded! Email: admin@minicrm.com | Password: password123');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedAdmin();
