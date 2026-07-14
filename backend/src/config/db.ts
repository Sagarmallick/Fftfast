import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/body-transformation';
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected successfully.');
  } catch (error) {
    console.warn('⚠️ Warning: MongoDB connection failed. Server is running in mock/offline mode.', error);
    // Disable command buffering so Mongoose queries fail immediately instead of hanging
    mongoose.set('bufferCommands', false);
  }
};
