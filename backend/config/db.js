import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) {
    return;
  }

  const uri = process.env.MONGO_URI;

  try {
    const conn = await mongoose.connect(uri || 'mongodb://127.0.0.1:27017/food-ordering', {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 20000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (process.env.NODE_ENV === 'production') {
      console.error(`MongoDB connection failed: ${error.message}`);
      throw error;
    }

    console.warn(`MongoDB connection failed: ${error.message}`);
    console.log('Starting an in-memory MongoDB instance for local development...');

    try {
      mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      const conn = await mongoose.connect(memoryUri, {
        dbName: 'food-ordering',
      });
      console.log(`MongoDB Connected (in-memory): ${conn.connection.host}`);
    } catch (memoryError) {
      console.error(`In-memory MongoDB startup failed: ${memoryError.message}`);
      setTimeout(connectDB, 5000);
    }
  }
};

export default connectDB;
