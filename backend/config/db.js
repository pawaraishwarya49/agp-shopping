const mongoose = require('mongoose');

let isConnected = false;

async function connectDB() {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aurora_shopping';
  
  console.log(`Attempting to connect to MongoDB...`);
  
  try {
    // 3-second timeout for server selection so the fallback is fast
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000
    });
    console.log('MongoDB connected successfully.');
    isConnected = true;
    return true;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    console.log('Using local JSON file storage fallback.');
    isConnected = false;
    return false;
  }
}

function getIsConnected() {
  return isConnected;
}

module.exports = {
  connectDB,
  getIsConnected
};
