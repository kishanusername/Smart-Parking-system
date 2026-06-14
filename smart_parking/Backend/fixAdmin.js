require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const fix = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected');

  const deleted = await User.deleteOne({ email: 'kishanapply670@gmail.com' });
  console.log('Deleted:', deleted.deletedCount);

  await User.create({
    name: 'Kishan Kumar Sah',
    nickname: 'smartparking24',
    email: 'kishanapply670@gmail.com',
    password: 'smarTparking24',
    role: 'admin',
  });

  console.log('✅ Admin recreated');
  process.exit();
};

fix().catch(err => { console.error(err); process.exit(1); });