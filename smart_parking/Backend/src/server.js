require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚗 Smart Parking Server running on http://localhost:${PORT}`);
    console.log(`📋 API health check at http://localhost:${PORT}/api/health\n`);
  });
});