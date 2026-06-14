require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const seedAdmin = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Delete any existing admin
  await User.deleteMany({ role: 'admin' });

  // Create the single admin
  await User.create({
    name: 'kishan Kumar Sah',
    nickname: 'smartparking24',   // stored lowercase
    email: 'kishanapply670@gmail.com',
    password: 'smarTparking24',
    role: 'admin',
  });

  console.log('✅ Admin created: nickname=smartparking24 password=smarTparking24');
  process.exit();
};

seedAdmin().catch(err => { console.error(err); process.exit(1); });