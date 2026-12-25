import mongoose from 'mongoose';

/**
 * Connect to MongoDB with a short timeout so a bad URI or an Atlas network
 * restriction fails quickly with a clear error.
 */
export async function connectDB(uri) {
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not set. Copy server/.env.example to server/.env and add your connection string.'
    );
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  return mongoose.connection;
}
